import { issueOrderInvoice } from './orderService.js';
export async function advanceOrder(tx, existing, body, actor) {
  const now = new Date();
  const data = { status: body.status };
  if (body.status === 'CONFIRMED' && !existing.confirmedAt) data.confirmedAt = now;
  if (body.status === 'SHIPPED') {
    if (!existing.confirmedAt) data.confirmedAt = now;
    data.shippedAt = now;
    if (body.courierName !== undefined) data.courierName = body.courierName;
    if (body.trackingNumber !== undefined) data.trackingNumber = body.trackingNumber;
    if (body.trackingUrl !== undefined) data.trackingUrl = body.trackingUrl;
  }
  if (body.status === 'DELIVERED') {
    data.deliveredAt = now;
    if (existing.paymentMethod === 'COD') {
      await tx.payment.updateMany({
        where: { orderId: existing.id, method: 'COD', status: 'COD_PENDING' },
        data: { status: 'COD_COLLECTED', paidAt: now },
      });
    }
  }

  await tx.order.update({ where: { id: existing.id, status: existing.status }, data });
  await tx.orderStatusHistory.create({
    data: {
      orderId: existing.id,
      fromStatus: existing.status,
      toStatus: body.status,
      note: body.note || `Order moved to ${body.status}`,
      changedByType: actor.user_type || 'SYSTEM',
      changedById: actor.id ? BigInt(actor.id) : null,
    },
  });

  await issueOrderInvoice(tx, existing.id);

}
