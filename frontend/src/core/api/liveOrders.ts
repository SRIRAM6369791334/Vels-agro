import {listAdminOrders, type ApiOrderItem} from './orderService';

export async function allOrders() {
  const orders = new Map<number, ApiOrderItem>();
  for (let page = 1; ; page++) {
    const result = await listAdminOrders({page, limit: 50});
    for (const order of result.items) orders.set(order.id, order);
    if (!result.items.length || page >= (result.meta?.totalPages ?? 1)) break;
  }
  return [...orders.values()];
}

function mapApiStatusToUi(status: ApiOrderItem['status']): string {
  switch (status) {
    case 'CONFIRMED':
      return 'picking';
    case 'PACKED':
      return 'packed';
    case 'SHIPPED':
      return 'shipped';
    case 'DELIVERED':
      return 'delivered';
    case 'CANCELLED':
      return 'cancelled';
    case 'PAYMENT_PENDING':
    case 'PLACED':
    default:
      return 'new';
  }
}

export function mapApiOrderToStore(o: ApiOrderItem) {
  const custKey = `cust-${o.customerId}`;
  const customer = {
    id: custKey,
    name: o.customer?.fullName || o.shippingAddress.fullName || `Customer #${o.customerId}`,
    kind: 'shopper' as const,
    contact: o.shippingAddress.fullName,
    email: o.customer?.email || '',
    phone: o.customer?.mobile || o.shippingAddress.phone || '',
    city: o.shippingAddress.cityDistrict || '',
    region: `${o.shippingAddress.state || ''} ${o.shippingAddress.pincode || ''}`.trim(),
    tags: ['Customer App'],
  };
  const createdTs = new Date(o.placedAt || o.createdAt || Date.now()).getTime();
  const uiStatus = mapApiStatusToUi(o.status);
  const paid = Boolean(o.payment && (o.payment.status === 'PAID' || o.payment.status === 'COD_COLLECTED'));

  return {
    id: `api-${o.id}`,
    _liveOrderId: o.id,
    _apiStatus: o.status,
    _invoiceId: o.invoice?.id ?? null,
    _liveCustomer: customer,
    _shipAddress: o.shippingAddress,
    _liveGrandTotal: o.totals.grandTotal,
    _shippingCharge: o.totals.shippingCharge,
    number: o.orderNumber,
    customerId: custKey,
    channel: 'online',
    orderType: 'retail_farmer',
    status: uiStatus,
    paid,
    paymentMethod: o.paymentMethod,
    paymentMode: o.paymentMethod === 'COD' ? 'Cash on Delivery' : (o.payment?.gatewayMethod || 'Razorpay / Online'),
    invoiceNumber: o.invoice?.invoiceNumber || undefined,
    transporterName: o.tracking.courierName || undefined,
    carrier: o.tracking.courierName || undefined,
    lrNumber: o.tracking.trackingNumber || undefined,
    tracking: o.tracking.trackingNumber || undefined,
    trackingUrl: o.tracking.trackingUrl || undefined,
    lines: o.items.map((it) => ({
      productId: String(it.productId),
      name: it.productName,
      sku: it.sku,
      hsn: it.hsnCode || '',
      gstRate: it.gstRate,
      qty: it.quantity,
      price: it.unitPrice,
    })),
    createdAt: createdTs,
    shipBy: createdTs + 2 * 86400000,
    history: o.statusHistory?.length
      ? o.statusHistory.map((h) => ({
          at: new Date(h.createdAt).getTime(),
          to: mapApiStatusToUi(h.toStatus as ApiOrderItem['status']),
          by: h.changedByType || 'System',
        }))
      : [{ at: createdTs, to: uiStatus, by: 'Customer Checkout' }],
  };
}


export function installOrders(store: any, items: ApiOrderItem[]) {
  store.orders = items.map(mapApiOrderToStore);
  store.customers = [...new Map(store.orders.map(o => [o.customerId, o._liveCustomer])).values()];
}
