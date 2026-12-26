/**
 * Mobile app view of an order: the app shows 11 statuses and a 7 step timeline,
 * the backend stores 7 order statuses + shipment + return data. This maps one to the other
 * so the approved app screens work without changing the admin order flow.
 *
 * App statuses (OrderStatus enum in the app):
 *   placed, paymentConfirmed, processing, packed, shipped, outForDelivery, delivered,
 *   cancelled, returnRequested, returned, deliveryFailed
 */

export const APP_FLOW = ['placed', 'paymentConfirmed', 'processing', 'packed', 'shipped', 'outForDelivery', 'delivered'];

const LABELS = {
  placed: 'Order Placed',
  paymentConfirmed: 'Payment Confirmed',
  processing: 'Processing',
  packed: 'Packed',
  shipped: 'Shipped',
  outForDelivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  returnRequested: 'Return Requested',
  returned: 'Returned & Refunded',
  deliveryFailed: 'Delivery Failed (RTO)',
};

const OPEN_RETURN = ['REQUESTED', 'APPROVED', 'PICKED_UP', 'RECEIVED'];
const DONE_RETURN = ['REFUNDED', 'REPLACED'];
const PACKED_SHIPMENT = ['CREATED', 'AWB_ASSIGNED', 'PICKUP_SCHEDULED'];

const iso = (d) => (d ? new Date(d).toISOString() : null);

function latest(list) {
  return Array.isArray(list) && list.length ? [...list].sort((a, b) => Number(b.id) - Number(a.id))[0] : null;
}

export function computeAppStatus(order) {
  const shipment = latest(order.shipments);
  const ret = latest(order.returnRequests);
  if (ret && DONE_RETURN.includes(ret.status)) return 'returned';
  if (ret && OPEN_RETURN.includes(ret.status)) return 'returnRequested';

  switch (order.status) {
    case 'CANCELLED':
      return 'cancelled';
    case 'DELIVERED':
      return 'delivered';
    case 'SHIPPED':
      if (shipment?.status === 'OUT_FOR_DELIVERY') return 'outForDelivery';
      if (['RTO', 'RTO_DELIVERED', 'LOST', 'DAMAGED'].includes(shipment?.status)) return 'deliveryFailed';
      return 'shipped';
    case 'PACKED': return 'packed';
    case 'CONFIRMED':
    case 'PLACED':
      if (shipment && PACKED_SHIPMENT.includes(shipment.status)) return 'packed';
      // Capture moves online orders to PLACED. Admin confirmation is separate.
      if (order.status === 'PLACED') {
        return order.paymentMethod === 'ONLINE' && order.payments?.some(p => p.status === 'PAID')
          ? 'paymentConfirmed' : 'placed';
      }
      return 'processing';
    case 'PAYMENT_PENDING':
    default:
      return 'placed';
  }
}

export function buildTimeline(order, appStatus) {
  const shipment = latest(order.shipments);
  const paid = Array.isArray(order.payments) ? order.payments.find((p) => p.status === 'PAID' || p.status === 'COD_COLLECTED') : null;
  const at = {
    placed: order.placedAt,
    paymentConfirmed: order.paymentMethod === 'COD' ? paid?.paidAt ?? null : paid?.paidAt ?? order.confirmedAt,
    processing: order.confirmedAt,
    packed: order.statusHistory?.find(h => h.toStatus === 'PACKED')?.createdAt ?? shipment?.createdAt ?? null,
    shipped: order.shippedAt ?? shipment?.shippedAt ?? null,
    outForDelivery: null,
    delivered: order.deliveredAt,
  };
  const currentIndex = APP_FLOW.indexOf(appStatus);
  const reached = currentIndex >= 0 ? currentIndex : appStatus === 'returnRequested' || appStatus === 'returned' ? APP_FLOW.length - 1 : -1;

  const steps = APP_FLOW.map((status, i) => ({
    status,
    label: status === 'paymentConfirmed' && order.paymentMethod === 'COD' ? 'Pay on Delivery' : LABELS[status],
    done: i <= reached,
    current: i === currentIndex,
    at: i <= reached ? iso(at[status]) : null,
  }));
  if (!APP_FLOW.includes(appStatus)) {
    steps.push({ status: appStatus, label: LABELS[appStatus], done: true, current: true, at: iso(order.cancelledAt ?? latest(order.returnRequests)?.createdAt ?? null) });
  }
  return steps;
}

const MOBILE_STATUS_BY_APP_STATUS = {
  paymentConfirmed: 'PAYMENT_CONFIRMED',
  processing: 'PROCESSING',
  packed: 'PACKED',
  shipped: 'SHIPPED',
  outForDelivery: 'OUT_FOR_DELIVERY',
  delivered: 'DELIVERED',
  cancelled: 'CANCELLED',
  returnRequested: 'RETURN_REQUESTED',
  returned: 'RETURNED',
  deliveryFailed: 'DELIVERY_FAILED',
};

/**
 * Status string expected by installed Flutter/Dart clients (ApiMappers.orderStatus).
 * Keeps non-Dart/admin fulfilment status untouched.
 */
export function mobileStatusForApp(orderStatus, appStatus) {
  if (!appStatus) return orderStatus;
  if (appStatus === 'paymentConfirmed' && orderStatus !== 'PLACED') return orderStatus;
  if (appStatus === 'processing' && orderStatus !== 'CONFIRMED') return orderStatus;
  return MOBILE_STATUS_BY_APP_STATUS[appStatus] ?? orderStatus;
}

/** Fields added to the order response for the app. */
export function appOrderFields(order) {
  const appStatus = computeAppStatus(order);
  const shipment = latest(order.shipments);
  const ret = latest(order.returnRequests);
  const deliveredAt = order.deliveredAt ? new Date(order.deliveredAt) : null;
  const windowDays = Math.max(0, ...(order.items ?? []).map((i) => Number(i.returnWindowDays ?? 0)));
  const returnOpenUntil = deliveredAt && windowDays > 0 ? new Date(deliveredAt.getTime() + windowDays * 86400000) : null;

  return {
    appStatus,
    appStatusLabel: LABELS[appStatus],
    timeline: buildTimeline(order, appStatus),
    canCancel: ['PAYMENT_PENDING', 'PLACED', 'CONFIRMED', 'PACKED'].includes(order.status) && (!shipment || PACKED_SHIPMENT.includes(shipment.status) || shipment.status === 'CANCELLED'),
    canReturn: order.status === 'DELIVERED' && !ret && Boolean(returnOpenUntil && returnOpenUntil > new Date()),
    returnWindowEndsAt: iso(returnOpenUntil),
    shipment: shipment
      ? {
          shipmentId: Number(shipment.id),
          status: shipment.status,
          courier: shipment.courierName ?? null,
          awb: shipment.awb ?? null,
          trackingUrl: shipment.trackingUrl ?? null,
          expectedBy: shipment.estimatedDeliveryDate ? new Date(shipment.estimatedDeliveryDate).toISOString().slice(0, 10) : null,
        }
      : order.trackingNumber
        ? { shipmentId: null, status: null, courier: order.courierName ?? null, awb: order.trackingNumber, trackingUrl: order.trackingUrl ?? null, expectedBy: null }
        : null,
    returnRequest: ret
      ? { returnId: Number(ret.id), returnNumber: ret.returnNumber, action: ret.action, status: ret.status, createdAt: iso(ret.createdAt) }
      : null,
  };
}
