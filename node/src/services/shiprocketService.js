import crypto from 'node:crypto';
import { getShiprocketConfig } from '../config/shippingEnv.js';
import { ApiError } from '../utils/customerResponse.js';

/**
 * Thin Shiprocket (courier partner) client.
 *
 * - Login token is cached in memory and renewed once on 401 (Shiprocket tokens live ~10 days).
 * - Every call has a timeout, so a slow courier API never hangs our request.
 * - Serviceability answers are cached briefly per pincode/weight to save calls.
 * - Credentials, tokens and customer details are never logged.
 */

const TIMEOUT_MS = 8000;
const TOKEN_TTL_MS = 9 * 24 * 60 * 60 * 1000; // renew a day before Shiprocket's 10 day expiry
const SERVICEABILITY_TTL_MS = 10 * 60 * 1000;
const SERVICEABILITY_CACHE_MAX = 2000;

let fetchImpl = (...args) => fetch(...args);
const tokenCache = { token: null, expiresAt: 0, pending: null };
const serviceabilityCache = new Map();

/** Test hook: inject a fake fetch (pass null to restore the real one) and clear caches. */
export function setShiprocketTransport(impl) {
  fetchImpl = impl || ((...args) => fetch(...args));
  tokenCache.token = null;
  tokenCache.expiresAt = 0;
  tokenCache.pending = null;
  serviceabilityCache.clear();
}

export function isShiprocketConfigured() {
  return getShiprocketConfig().isConfigured;
}

async function login(cfg) {
  const res = await fetchImpl(`${cfg.baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: cfg.email, password: cfg.password }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.token) {
    console.error(`Shiprocket login failed: HTTP ${res.status}`);
    throw new ApiError('PROVIDER_DOWN');
  }
  tokenCache.token = body.token;
  tokenCache.expiresAt = Date.now() + TOKEN_TTL_MS;
  return body.token;
}

async function getToken(cfg, { force = false } = {}) {
  if (!force && tokenCache.token && Date.now() < tokenCache.expiresAt) return tokenCache.token;
  // Many requests at once share one login call.
  if (!tokenCache.pending) {
    tokenCache.pending = login(cfg).finally(() => {
      tokenCache.pending = null;
    });
  }
  return tokenCache.pending;
}

async function call(path, { method = 'GET', body, query } = {}) {
  const cfg = getShiprocketConfig();
  if (!cfg.isConfigured) throw new ApiError('NOT_CONFIGURED', null, null, 'Courier partner is not configured');

  const qs = query ? `?${new URLSearchParams(query).toString()}` : '';
  const url = `${cfg.baseUrl}${path}${qs}`;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const token = await getToken(cfg, { force: attempt > 0 });
    let res;
    try {
      res = await fetchImpl(url, {
        method,
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        ...(body !== undefined && { body: JSON.stringify(body) }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (error) {
      console.error(`Shiprocket ${method} ${path} network error: ${error.name}`);
      throw new ApiError('PROVIDER_DOWN');
    }
    if (res.status === 401 && attempt === 0) continue; // token revoked early: log in again once
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      console.error(`Shiprocket ${method} ${path} failed: HTTP ${res.status}`);
      const err = new ApiError(res.status >= 500 ? 'PROVIDER_DOWN' : 'VALIDATION_FAILED', null, null,
        res.status >= 500 ? undefined : `Courier partner rejected the request: ${String(data?.message ?? 'unknown error').slice(0, 200)}`);
      err.providerStatus = res.status;
      throw err;
    }
    return data;
  }
  throw new ApiError('PROVIDER_DOWN');
}

// ---------------------------------------------------------------------------
// Serviceability (delivery check)
// ---------------------------------------------------------------------------

function cacheGet(key) {
  const hit = serviceabilityCache.get(key);
  if (!hit) return null;
  if (hit.expiresAt < Date.now()) {
    serviceabilityCache.delete(key);
    return null;
  }
  return hit.value;
}

function cacheSet(key, value) {
  if (serviceabilityCache.size >= SERVICEABILITY_CACHE_MAX) {
    serviceabilityCache.delete(serviceabilityCache.keys().next().value); // drop oldest
  }
  serviceabilityCache.set(key, { value, expiresAt: Date.now() + SERVICEABILITY_TTL_MS });
}

function pickBest(companies, recommendedId) {
  if (!Array.isArray(companies) || companies.length === 0) return null;
  return (
    companies.find((c) => Number(c.courier_company_id) === Number(recommendedId)) ||
    [...companies].sort((a, b) => Number(a.estimated_delivery_days ?? 99) - Number(b.estimated_delivery_days ?? 99))[0]
  );
}

function toIsoDate(value) {
  if (!value) return null;
  const d = new Date(String(value).replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 10);
}

/**
 * Can Shiprocket deliver to this pincode, and by when?
 * @returns {{serviceable: boolean, estimatedDeliveryDate: string|null, estimatedDays: number|null, courierName: string|null, codAvailable: boolean}}
 */
export async function checkServiceability({ deliveryPincode, weightKg = 1, cod = false }) {
  const cfg = getShiprocketConfig();
  const weight = Math.max(0.1, Math.round(Number(weightKg) * 10) / 10);
  const key = `${cfg.pickupPincode}:${deliveryPincode}:${weight}:${cod ? 1 : 0}`;
  const cached = cacheGet(key);
  if (cached) return cached;

  const data = await call('/courier/serviceability/', {
    query: {
      pickup_postcode: cfg.pickupPincode,
      delivery_postcode: deliveryPincode,
      weight: String(weight),
      cod: cod ? '1' : '0',
    },
  });

  const companies = data?.data?.available_courier_companies ?? [];
  const best = pickBest(companies, data?.data?.recommended_courier_company_id);
  const result = best
    ? {
        serviceable: true,
        estimatedDeliveryDate: toIsoDate(best.etd),
        estimatedDays: best.estimated_delivery_days != null ? Number(best.estimated_delivery_days) : null,
        courierName: best.courier_name ?? null,
        codAvailable: companies.some((c) => Number(c.cod) === 1),
      }
    : { serviceable: false, estimatedDeliveryDate: null, estimatedDays: null, courierName: null, codAvailable: false };

  cacheSet(key, result);
  return result;
}

// ---------------------------------------------------------------------------
// Shipment creation (admin action after an order is confirmed)
// ---------------------------------------------------------------------------

function formatDate(d) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Splits "Kumar Raja S" into Shiprocket's first and last name fields. */
function splitName(full) {
  const parts = String(full || '').trim().split(/\s+/);
  return { first: parts[0] || 'Customer', last: parts.slice(1).join(' ') };
}

/**
 * Creates the Shiprocket order and assigns an AWB.
 * `order` is a Prisma order with items and items.product (for weight and size).
 */
export async function createShipmentForOrder(order, { courierId } = {}) {
  const cfg = getShiprocketConfig();
  const name = splitName(order.shipName);

  let weight = 0;
  let length = 10;
  let breadth = 10;
  let height = 0;
  for (const item of order.items) {
    const qty = Number(item.quantity) - Number(item.cancelledQuantity ?? 0);
    if (qty <= 0) continue;
    const p = item.product ?? {};
    weight += Number(p.weightKg ?? 1) * qty;
    length = Math.max(length, Number(p.lengthCm ?? 10));
    breadth = Math.max(breadth, Number(p.widthCm ?? 10));
    height += Number(p.heightCm ?? 10) * qty; // stacked boxes
  }

  const payload = {
    order_id: order.orderNumber,
    order_date: formatDate(order.placedAt ?? new Date()),
    pickup_location: cfg.pickupLocation,
    billing_customer_name: name.first,
    billing_last_name: name.last,
    billing_address: order.shipAddressLine,
    billing_address_2: [order.shipArea, order.shipLandmark].filter(Boolean).join(', '),
    billing_city: order.shipCityDistrict,
    billing_pincode: order.shipPincode,
    billing_state: order.shipState,
    billing_country: 'India',
    billing_phone: order.shipPhone,
    shipping_is_billing: true,
    order_items: order.items
      .filter((i) => Number(i.quantity) - Number(i.cancelledQuantity ?? 0) > 0)
      .map((i) => ({
        name: i.productName,
        sku: i.sku,
        units: Number(i.quantity) - Number(i.cancelledQuantity ?? 0),
        selling_price: Number(i.unitPrice),
        hsn: i.hsnCode ?? '',
        tax: Number(i.gstRate ?? 0),
      })),
    payment_method: order.paymentMethod === 'COD' ? 'COD' : 'Prepaid',
    sub_total: Number(order.grandTotal),
    length: Math.min(length, 300),
    breadth: Math.min(breadth, 300),
    height: Math.min(Math.max(height, 1), 300),
    weight: Math.max(0.1, Math.round(weight * 100) / 100),
  };

  const created = await call('/orders/create/adhoc', { method: 'POST', body: payload });
  const providerOrderId = created?.order_id != null ? String(created.order_id) : null;
  const providerShipmentId = created?.shipment_id != null ? String(created.shipment_id) : null;
  if (!providerShipmentId) throw new ApiError('PROVIDER_DOWN', null, null, 'Courier partner did not return a shipment id');

  const assigned = await call('/courier/assign/awb', {
    method: 'POST',
    body: { shipment_id: providerShipmentId, ...(courierId && { courier_id: String(courierId) }) },
  });
  // Shiprocket has returned this both flat and nested under response.data.
  const awbData = assigned?.response?.data ?? assigned ?? {};
  const awb = awbData.awb_code ? String(awbData.awb_code) : null;

  if (awb) {
    // Pickup request; failure here is not fatal (admin can request pickup from the panel).
    await call('/courier/generate/pickup', { method: 'POST', body: { shipment_id: [providerShipmentId] } }).catch((e) =>
      console.error(`Shiprocket pickup request failed for shipment ${providerShipmentId}: ${e.message}`));
  }

  return {
    providerOrderId,
    providerShipmentId,
    awb,
    courierName: awbData.courier_name ?? null,
    trackingUrl: awb ? `https://shiprocket.co/tracking/${encodeURIComponent(awb)}` : null,
  };
}

// ---------------------------------------------------------------------------
// Tracking
// ---------------------------------------------------------------------------

/** Live tracking by AWB, normalised to { status, etd, trackingUrl, scans[] }. */
export async function trackAwb(awb) {
  const data = await call(`/courier/track/awb/${encodeURIComponent(awb)}`);
  const t = data?.tracking_data ?? {};
  const track = Array.isArray(t.shipment_track) ? t.shipment_track[0] ?? {} : {};
  const activities = Array.isArray(t.shipment_track_activities) ? t.shipment_track_activities : [];
  return {
    currentStatus: track.current_status ?? null,
    etd: toIsoDate(t.etd ?? track.edd),
    trackingUrl: t.track_url ?? null,
    scans: activities.map((a) => ({
      date: a.date,
      label: a['sr-status-label'] ?? a.status ?? null,
      activity: a.activity ?? null,
      location: a.location ?? null,
    })),
  };
}

/** Cancel a Shiprocket order (before pickup). Uses the Shiprocket order id saved on the shipment. */
export async function cancelProviderOrder(providerOrderId) {
  if (!providerOrderId) return false;
  await call('/orders/cancel', { method: 'POST', body: { ids: [Number(providerOrderId)] } });
  return true;
}

// ---------------------------------------------------------------------------
// Webhook
// ---------------------------------------------------------------------------

/** Constant-time check of the `x-api-key` header against SHIPROCKET_WEBHOOK_TOKEN. */
export function verifyWebhookToken(headerValue) {
  const expected = (process.env.SHIPROCKET_WEBHOOK_TOKEN || '').trim();
  if (!expected || !headerValue) return false;
  const a = crypto.createHash('sha256').update(String(headerValue)).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}
