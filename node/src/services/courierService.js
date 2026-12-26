import crypto from 'node:crypto';
import { getPrisma } from '../config/prismaClient.js';
import { ApiError } from '../utils/customerResponse.js';
import { createNotification, pushStored } from './notificationService.js';
import { computeAppStatus } from './orderAppView.js';
import { issueOrderInvoice } from './orderService.js';
import * as shiprocket from './shiprocketService.js';

/**
 * Courier partner flow (Shiprocket) for the mobile app:
 *   delivery check -> admin creates shipment (AWB) -> webhook / live sync -> app tracking screen.
 *
 * Shipment status only moves forward (status_rank), so late or repeated webhooks
 * can never take a DELIVERED parcel back to IN_TRANSIT.
 */

export const SHIPMENT_STATUS_RANK = {
  CREATED: 0,
  AWB_ASSIGNED: 1,
  PICKUP_SCHEDULED: 2,
  PICKED_UP: 3,
  IN_TRANSIT: 4,
  OUT_FOR_DELIVERY: 5,
  UNDELIVERED: 5,
  DELIVERED: 6,
  RTO: 7,
  RTO_DELIVERED: 8,
  LOST: 9,
  DAMAGED: 9,
  CANCELLED: 10,
};

const TERMINAL = new Set(['DELIVERED', 'RTO_DELIVERED', 'LOST', 'DAMAGED', 'CANCELLED']);
const LIVE_SYNC_AFTER_MS = 15 * 60 * 1000;

const PROVIDER_STATUS_MAP = [
  [/^(RTO DELIVERED)$/, 'RTO_DELIVERED'],
  [/^RTO/, 'RTO'],
  [/^(CANCELED|CANCELLED|CANCELLATION REQUESTED)$/, 'CANCELLED'],
  [/^(LOST)$/, 'LOST'],
  [/^(DAMAGED|DESTROYED)$/, 'DAMAGED'],
  [/^DELIVERED$/, 'DELIVERED'],
  [/^OUT FOR DELIVERY$/, 'OUT_FOR_DELIVERY'],
  [/^(UNDELIVERED|DELIVERY DELAYED|FAILED DELIVERY)/, 'UNDELIVERED'],
  [/^(IN TRANSIT|REACHED.*HUB|MISROUTED|IN TRANSIT.*)$/, 'IN_TRANSIT'],
  [/^(PICKED UP|SHIPPED)$/, 'PICKED_UP'],
  [/^(PICKUP|MANIFEST|OUT FOR PICKUP)/, 'PICKUP_SCHEDULED'],
  [/^(NEW|AWB ASSIGNED|INVOICED|READY TO SHIP)$/, 'AWB_ASSIGNED'],
];

/** Maps a Shiprocket label ("IN TRANSIT", "Out For Delivery", "RTO Initiated") to our status, or null. */
export function mapProviderStatus(label) {
  const text = String(label ?? '').trim().toUpperCase().replace(/[_-]+/g, ' ').replace(/\s+/g, ' ');
  if (!text || text === 'NA') return null;
  for (const [re, status] of PROVIDER_STATUS_MAP) if (re.test(text)) return status;
  return null;
}

const NOTIFY_ON = {
  PICKED_UP: ['Order shipped', (o) => `Your order ${o} has been picked up by the courier.`],
  OUT_FOR_DELIVERY: ['Out for delivery', (o) => `Your order ${o} will be delivered today.`],
  DELIVERED: ['Order delivered', (o) => `Your order ${o} has been delivered. Rate your purchase!`],
  UNDELIVERED: ['Delivery attempt failed', (o) => `The courier could not deliver order ${o}. They will try again.`],
  RTO: ['Order returning to seller', (o) => `Order ${o} could not be delivered and is being returned.`],
};

const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');

function parseProviderDate(value) {
  if (!value) return null;
  const s = String(value).trim();
  // "23 05 2023 11:43:52" (webhook current_timestamp)
  const dmy = s.match(/^(\d{2}) (\d{2}) (\d{4}) (\d{2}):(\d{2}):(\d{2})$/);
  const d = dmy ? new Date(`${dmy[3]}-${dmy[2]}-${dmy[1]}T${dmy[4]}:${dmy[5]}:${dmy[6]}+05:30`) : new Date(`${s.replace(' ', 'T')}+05:30`);
  return Number.isNaN(d.getTime()) ? null : d;
}

function serializeShipment(s) {
  return {
    shipmentId: Number(s.id),
    status: s.status,
    courier: s.courierName ?? null,
    awb: s.awb ?? null,
    trackingUrl: s.trackingUrl ?? null,
    estimatedDeliveryDate: s.estimatedDeliveryDate ? s.estimatedDeliveryDate.toISOString().slice(0, 10) : null,
    shippedAt: s.shippedAt?.toISOString() ?? null,
    deliveredAt: s.deliveredAt?.toISOString() ?? null,
    events: (s.events ?? []).map((e) => ({
      status: e.status,
      label: e.providerStatus ?? null,
      location: e.location ?? null,
      at: e.occurredAt.toISOString(),
    })),
  };
}

// ---------------------------------------------------------------------------
// Delivery check
// ---------------------------------------------------------------------------

async function serviceabilityOrUnknown(args) {
  if (!shiprocket.isShiprocketConfigured()) {
    return { serviceable: null, estimatedDeliveryDate: null, estimatedDays: null, courierName: null, codAvailable: false, source: 'UNAVAILABLE' };
  }
  try {
    return { ...(await shiprocket.checkServiceability(args)), source: 'COURIER' };
  } catch (error) {
    if (error.providerStatus && error.providerStatus < 500) {
      // Shiprocket answers 4xx for unknown pincodes: that is a real "no".
      return { serviceable: false, estimatedDeliveryDate: null, estimatedDays: null, courierName: null, codAvailable: false, source: 'COURIER' };
    }
    // Contract: provider failure means "unknown", never "not serviceable".
    return { serviceable: null, estimatedDeliveryDate: null, estimatedDays: null, courierName: null, codAvailable: false, source: 'UNAVAILABLE' };
  }
}

export async function checkProductDelivery(productId, { pincode, quantity = 1 }, prisma = getPrisma()) {
  const product = await prisma.product.findFirst({
    where: { id: BigInt(productId), deletedAt: null, isActive: true },
    select: { id: true, weightKg: true, stockQty: true },
  });
  if (!product) throw new ApiError('NOT_FOUND');
  const result = await serviceabilityOrUnknown({ deliveryPincode: pincode, weightKg: Number(product.weightKg) * quantity });
  return { pincode, quantity, inStock: product.stockQty >= quantity, ...result };
}

export async function checkPincode({ pincode }) {
  return { pincode, ...(await serviceabilityOrUnknown({ deliveryPincode: pincode, weightKg: 1 })) };
}

// ---------------------------------------------------------------------------
// Shipment events (shared by webhook and live sync)
// ---------------------------------------------------------------------------

/**
 * Stores scans and moves the shipment + order forward. Runs inside one transaction.
 * @returns the notifications created (push them after commit)
 */
async function applyTrackingUpdate(tx, shipment, { currentStatusLabel, etd, scans = [], courierName, at = new Date() }) {
  const events = scans
    .map((scan) => {
      const status = mapProviderStatus(scan.label) ?? mapProviderStatus(scan.activity);
      const occurredAt = parseProviderDate(scan.date);
      if (!occurredAt) return null;
      return {
        shipmentId: shipment.id,
        status: status ?? 'UPDATE',
        providerStatus: scan.label ? String(scan.label).slice(0, 80) : null,
        location: scan.location ? String(scan.location).slice(0, 150) : null,
        occurredAt,
        eventKey: sha256(`${shipment.id}|${scan.date}|${scan.label}|${scan.activity}|${scan.location}`),
      };
    })
    .filter(Boolean);
  if (events.length) await tx.shipmentEvent.createMany({ data: events, skipDuplicates: true });

  const next = mapProviderStatus(currentStatusLabel);
  const data = { lastSyncedAt: at };
  if (courierName && !shipment.courierName) data.courierName = String(courierName).slice(0, 100);
  if (etd) data.estimatedDeliveryDate = new Date(`${etd}T00:00:00Z`);

  let moved = false;
  if (next && SHIPMENT_STATUS_RANK[next] >= shipment.statusRank && next !== shipment.status && !TERMINAL.has(shipment.status)) {
    // Conditional update = no lost race between two webhooks.
    const { count } = await tx.shipment.updateMany({
      where: { id: shipment.id, statusRank: { lte: SHIPMENT_STATUS_RANK[next] } },
      data: {
        ...data,
        status: next,
        statusRank: SHIPMENT_STATUS_RANK[next],
        ...(next === 'PICKED_UP' && !shipment.shippedAt && { shippedAt: at }),
        ...(next === 'DELIVERED' && { deliveredAt: at }),
      },
    });
    moved = count > 0;
  }
  if (!moved) await tx.shipment.update({ where: { id: shipment.id }, data });
  if (!moved) return [];

  return syncOrderFromShipment(tx, shipment, next, at);
}

async function syncOrderFromShipment(tx, shipment, status, at) {
  const order = await tx.order.findFirst({ where: { id: shipment.orderId } });
  if (!order) return [];

  const history = [];
  const data = {};
  const inMotion = ['PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'UNDELIVERED', 'DELIVERED'].includes(status);
  let current = order.status;

  if (inMotion && ['PLACED', 'CONFIRMED', 'PACKED'].includes(current)) {
    data.status = 'SHIPPED';
    data.shippedAt = at;
    if (!order.confirmedAt) data.confirmedAt = at;
    history.push({ fromStatus: current, toStatus: 'SHIPPED', note: 'Picked up by courier' });
    current = 'SHIPPED';
  }
  if (status === 'DELIVERED' && current === 'SHIPPED') {
    data.status = 'DELIVERED';
    data.deliveredAt = at;
    history.push({ fromStatus: current, toStatus: 'DELIVERED', note: 'Delivered by courier' });
    if (order.paymentMethod === 'COD') {
      await tx.payment.updateMany({
        where: { orderId: order.id, method: 'COD', status: 'COD_PENDING' },
        data: { status: 'COD_COLLECTED', paidAt: at },
      });
    }
  }
  // Keep the legacy order columns in step so the admin web panel shows the courier too.
  if (shipment.awb && !order.trackingNumber) {
    data.trackingNumber = shipment.awb;
    data.courierName = shipment.courierName;
    data.trackingUrl = shipment.trackingUrl;
  }

  if (Object.keys(data).length) await tx.order.update({ where: { id: order.id }, data });
  for (const h of history) {
    await tx.orderStatusHistory.create({
      data: { orderId: order.id, ...h, changedByType: 'COURIER', changedById: null },
    });
  }
  if (history.length) await issueOrderInvoice(tx, order.id);

  // Jumping straight from AWB to IN_TRANSIT still tells the customer "shipped" once.
  const movedToShipped = history.some((h) => h.toStatus === 'SHIPPED');
  const noticeKey = status === 'DELIVERED' ? 'DELIVERED' : movedToShipped ? 'PICKED_UP' : status === 'PICKED_UP' ? null : status;
  const notice = noticeKey ? NOTIFY_ON[noticeKey] : null;
  if (!notice) return [];
  return [
    await createNotification(tx, order.customerId, {
      type: 'SHIPMENT',
      title: notice[0],
      body: notice[1](order.orderNumber),
      referenceType: 'ORDER',
      referenceId: order.id,
    }),
  ];
}

// ---------------------------------------------------------------------------
// Webhook (API-W002)
// ---------------------------------------------------------------------------

export async function handleCourierWebhook(headerToken, body, prisma = getPrisma()) {
  if (!shiprocket.verifyWebhookToken(headerToken)) throw new ApiError('SIGNATURE_INVALID');

  const awb = typeof body?.awb === 'string' || typeof body?.awb === 'number' ? String(body.awb).trim() : '';
  const currentStatus = typeof body?.current_status === 'string' ? body.current_status : null;
  if (!awb || awb.length > 60 || !currentStatus) {
    throw new ApiError('VALIDATION_FAILED', [{ field: 'awb', message: 'awb and current_status are required' }]);
  }

  const eventKey = sha256(`shiprocket|${awb}|${currentStatus}|${body.current_timestamp ?? ''}|${body.scans?.length ?? 0}`);
  const shipment = await prisma.shipment.findUnique({ where: { awb } });

  try {
    await prisma.webhookEvent.create({
      data: {
        provider: 'SHIPROCKET',
        eventKey,
        status: shipment ? 'PROCESSED' : 'UNMATCHED', // unknown AWB is kept and flagged
        reference: awb,
        payload: { awb, current_status: currentStatus, current_timestamp: body.current_timestamp ?? null, etd: body.etd ?? null },
      },
    });
  } catch (error) {
    if (error?.code === 'P2002') return { duplicate: true }; // already handled: Shiprocket retries
    throw error;
  }
  if (!shipment) return { matched: false };

  const scans = Array.isArray(body.scans)
    ? body.scans.slice(0, 200).map((s) => ({ date: s?.date, label: s?.['sr-status-label'], activity: s?.activity, location: s?.location }))
    : [];
  const etd = body.etd ? String(body.etd).slice(0, 10) : null;

  const notices = await prisma.$transaction((tx) =>
    applyTrackingUpdate(tx, shipment, {
      currentStatusLabel: currentStatus,
      etd: /^\d{4}-\d{2}-\d{2}$/.test(etd ?? '') ? etd : null,
      scans,
      courierName: body.courier_name,
    }));
  notices.forEach((n) => pushStored(n, prisma));
  return { matched: true };
}

// ---------------------------------------------------------------------------
// Customer tracking (API-C044)
// ---------------------------------------------------------------------------

const shipmentInclude = { events: { orderBy: { occurredAt: 'desc' }, take: 50 } };

export async function getOrderTracking(customerId, orderId, prisma = getPrisma()) {
  const order = await prisma.order.findFirst({
    where: { id: BigInt(orderId), customerId: BigInt(customerId) },
    select: {
      id: true,
      orderNumber: true,
      status: true,
      paymentMethod: true,
      courierName: true,
      trackingNumber: true,
      trackingUrl: true,
      shippedAt: true,
      deliveredAt: true,
      payments: { select: { status: true } },
      returnRequests: { orderBy: { id: 'desc' }, take: 1, select: { id: true, status: true } },
    },
  });
  if (!order) throw new ApiError('NOT_FOUND');

  let shipments = await prisma.shipment.findMany({
    where: { orderId: order.id },
    include: shipmentInclude,
    orderBy: { id: 'asc' },
  });

  // Webhooks can be missed; refresh stale, still-moving shipments from Shiprocket (best effort).
  const stale = shipments.filter(
    (s) => s.awb && !TERMINAL.has(s.status) && (!s.lastSyncedAt || Date.now() - s.lastSyncedAt.getTime() > LIVE_SYNC_AFTER_MS),
  );
  if (stale.length && shiprocket.isShiprocketConfigured()) {
    for (const s of stale) {
      try {
        const live = await shiprocket.trackAwb(s.awb);
        const notices = await prisma.$transaction((tx) =>
          applyTrackingUpdate(tx, s, { currentStatusLabel: live.currentStatus, etd: live.etd, scans: live.scans }));
        notices.forEach((n) => pushStored(n, prisma));
      } catch (error) {
        console.error(`Live tracking refresh failed for shipment ${s.id}: ${error.message}`);
      }
    }
    shipments = await prisma.shipment.findMany({ where: { orderId: order.id }, include: shipmentInclude, orderBy: { id: 'asc' } });
  }

  const appStatus = computeAppStatus({ ...order, shipments });

  // Orders shipped by hand from the admin panel (courier + AWB typed in) still show tracking.
  if (!shipments.length && order.trackingNumber) {
    return {
      orderId: Number(order.id),
      orderNumber: order.orderNumber,
      orderStatus: order.status,
      appStatus,
      shipments: [{
        shipmentId: null,
        status: order.status === 'DELIVERED' ? 'DELIVERED' : 'IN_TRANSIT',
        courier: order.courierName ?? null,
        awb: order.trackingNumber,
        trackingUrl: order.trackingUrl ?? null,
        estimatedDeliveryDate: null,
        shippedAt: order.shippedAt?.toISOString() ?? null,
        deliveredAt: order.deliveredAt?.toISOString() ?? null,
        events: [],
      }],
    };
  }

  return {
    orderId: Number(order.id),
    orderNumber: order.orderNumber,
    orderStatus: order.status,
    appStatus,
    shipments: shipments.map(serializeShipment),
  };
}

// ---------------------------------------------------------------------------
// Admin: create shipment with the courier partner
// ---------------------------------------------------------------------------

export async function createShipment(orderId, { courierId } = {}, prisma = getPrisma()) {
  const order = await prisma.order.findFirst({
    where: { id: BigInt(orderId) },
    include: { items: { include: { product: { select: { weightKg: true, lengthCm: true, widthCm: true, heightCm: true } } } } },
  });
  if (!order) throw new ApiError('NOT_FOUND', null, null, 'Order not found.');
  if (!['PLACED', 'CONFIRMED', 'PACKED'].includes(order.status)) {
    throw new ApiError('INVALID_STATE', null, null, `A shipment cannot be created for an order in status ${order.status}.`);
  }
  const open = await prisma.shipment.findFirst({ where: { orderId: order.id, status: { notIn: ['CANCELLED', 'RTO_DELIVERED'] } } });
  if (open) throw new ApiError('ALREADY_EXISTS', null, null, 'This order already has an active shipment.');

  const created = await shiprocket.createShipmentForOrder(order, { courierId });
  const status = created.awb ? 'AWB_ASSIGNED' : 'CREATED';

  const shipment = await prisma.$transaction(async (tx) => {
    const row = await tx.shipment.create({
      data: {
        orderId: order.id,
        provider: 'SHIPROCKET',
        providerOrderId: created.providerOrderId,
        providerShipmentId: created.providerShipmentId,
        courierName: created.courierName,
        awb: created.awb,
        trackingUrl: created.trackingUrl,
        status,
        statusRank: SHIPMENT_STATUS_RANK[status],
        lastSyncedAt: new Date(),
      },
      include: shipmentInclude,
    });
    if (created.awb) {
      await tx.order.update({
        where: { id: order.id },
        data: {
          courierName: created.courierName,
          trackingNumber: created.awb,
          trackingUrl: created.trackingUrl,
          ...(order.status === 'PLACED' && { status: 'CONFIRMED', confirmedAt: order.confirmedAt ?? new Date() }),
        },
      });
      if (order.status === 'PLACED') {
        await tx.orderStatusHistory.create({
          data: { orderId: order.id, fromStatus: 'PLACED', toStatus: 'CONFIRMED', note: 'Courier assigned', changedByType: 'SYSTEM' },
        });
      }
    }
    return row;
  });

  return serializeShipment(shipment);
}
