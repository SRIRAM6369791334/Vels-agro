import crypto from 'node:crypto';
import env from '../config/env.js';

const RAZORPAY_API_BASE = 'https://api.razorpay.com/v1';

let gatewayOverride = null;

/** Test / local harness injection hook (pass null to restore live HTTP client). */
export function setRazorpayGateway(mockImpl) {
  gatewayOverride = mockImpl || null;
}

export function getRazorpayConfig() {
  const keyId = (process.env.RAZORPAY_KEY || process.env.RAZORPAY_KEY_ID || '').trim();
  const keySecret = (process.env.RAZORPAY_SECRET || process.env.RAZORPAY_KEY_SECRET || '').trim();
  const webhookSecret = (process.env.RAZORPAY_WEBHOOK_SECRET || '').trim();
  return {
    keyId,
    keySecret,
    webhookSecret,
    isConfigured: Boolean(keyId && keySecret),
  };
}

function authHeader({ keyId, keySecret }) {
  return `Basic ${Buffer.from(`${keyId}:${keySecret}`, 'utf8').toString('base64')}`;
}

async function razorpayFetch(path, { method = 'GET', body } = {}) {
  const cfg = getRazorpayConfig();
  if (!cfg.isConfigured) {
    throw new Error('Razorpay credentials (RAZORPAY_KEY / RAZORPAY_SECRET) are not configured.');
  }

  const res = await fetch(`${RAZORPAY_API_BASE}${path}`, {
    method,
    headers: {
      Authorization: authHeader(cfg),
      'Content-Type': 'application/json',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const errMsg = payload?.error?.description || payload?.message || `Razorpay API error (${res.status})`;
    const error = new Error(errMsg);
    error.statusCode = 503;
    error.razorpayStatus = res.status;
    throw error;
  }
  return payload;
}

/**
 * Creates a genuine Razorpay Order via https://api.razorpay.com/v1/orders.
 * Returns { gatewayOrderId, amountPaise, currency, receipt, status, keyId, sandboxMode }.
 */
export async function createGatewayOrder({ amountPaise, currency = 'INR', receipt, notes = {} }) {
  const cfg = getRazorpayConfig();

  if (gatewayOverride?.createOrder) {
    return gatewayOverride.createOrder({ amountPaise, currency, receipt, notes, keyId: cfg.keyId });
  }

  if (!cfg.isConfigured) {
    if (env.isProduction) {
      const error = new Error('Razorpay payment gateway is not configured on the server.');
      error.statusCode = 503;
      throw error;
    }
    return {
      gatewayOrderId: `order_dev_${crypto.randomBytes(6).toString('hex')}`,
      amountPaise,
      currency,
      receipt,
      status: 'created',
      keyId: 'rzp_test_dev_unconfigured',
      sandboxMode: true,
    };
  }

  const created = await razorpayFetch('/orders', {
    method: 'POST',
    body: {
      amount: amountPaise,
      currency,
      receipt: String(receipt).slice(0, 40),
      payment_capture: 1,
      notes,
    },
  });

  return {
    gatewayOrderId: created.id,
    amountPaise: created.amount,
    currency: created.currency || currency,
    receipt: created.receipt,
    status: created.status,
    keyId: cfg.keyId,
    sandboxMode: cfg.keyId.startsWith('rzp_test_'),
  };
}

export async function findGatewayOrder(receipt, gatewayOrderId) {
  if (gatewayOverride) return gatewayOverride.findOrder?.(receipt, gatewayOrderId) ?? null;
  if (!getRazorpayConfig().isConfigured && !env.isProduction) return null;
  if (gatewayOrderId) {
    const order = await razorpayFetch(`/orders/${encodeURIComponent(gatewayOrderId)}`);
    if (order.id !== gatewayOrderId) throw new Error('Unexpected Razorpay order');
    return order;
  }
  const result = await razorpayFetch(`/orders?receipt=${encodeURIComponent(receipt)}`);
  const matches = result.items.filter(item => item.receipt === receipt);
  if (matches.length > 1) throw new Error('Ambiguous Razorpay receipt');
  return matches[0] ?? null;
}

export async function fetchGatewayPayment(gatewayPaymentId) {
  if (gatewayOverride?.fetchPayment) {
    return gatewayOverride.fetchPayment(gatewayPaymentId);
  }
  return razorpayFetch(`/payments/${encodeURIComponent(gatewayPaymentId)}`);
}

function timingSafeHexEquals(aStr, bStr) {
  const a = Buffer.from(String(aStr || ''), 'utf8');
  const b = Buffer.from(String(bStr || ''), 'utf8');
  return a.length > 0 && a.length === b.length && crypto.timingSafeEqual(a, b);
}

/**
 * Strict Razorpay Checkout signature check:
 * HMAC-SHA256(razorpay_order_id + '|' + razorpay_payment_id, RAZORPAY_SECRET)
 */
export function verifyCheckoutSignature({ gatewayOrderId, gatewayPaymentId, signature }) {
  const { keySecret } = getRazorpayConfig();
  if (!keySecret) {
    if (env.isProduction) return false;
    const lowered = String(signature || '').trim().toLowerCase();
    return lowered.length >= 4 && !lowered.includes('invalid') && !lowered.includes('bad') && !lowered.includes('fail');
  }

  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(`${gatewayOrderId}|${gatewayPaymentId}`)
    .digest('hex');
  return timingSafeHexEquals(expected, signature);
}

/**
 * Strict Razorpay Webhook verification:
 * X-Razorpay-Signature === HMAC-SHA256(rawBodyBuffer, RAZORPAY_WEBHOOK_SECRET)
 */
export function verifyWebhookSignature(rawBody, signatureHeader) {
  const { webhookSecret } = getRazorpayConfig();
  if (!webhookSecret || !rawBody || !signatureHeader) return false;
  const expected = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex');
  return timingSafeHexEquals(expected, String(signatureHeader).trim());
}
