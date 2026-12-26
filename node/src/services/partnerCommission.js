import { Prisma } from '@prisma/client';

export const decimal = value => new Prisma.Decimal(value ?? 0);
export function commissionEntry(order) {
  const base = order.itemsTotal.minus(order.couponDiscountTotal).minus(order.taxTotal);
  let reversed = decimal(0);
  for (const request of order.returnRequests) {
    const gross = request.items.reduce((sum, item) => sum.plus(item.amount), decimal(0));
    if (!gross.gt(0)) continue;
    const share = decimal(request.refundAmount ?? gross).div(gross);
    for (const item of request.items) {
      reversed = reversed.plus(item.amount.mul(share).div(decimal(1).plus(item.orderItem.gstRate.div(100))));
    }
  }
  const eligible = Prisma.Decimal.max(0, base.minus(reversed).toDecimalPlaces(2));
  const earned = order.status === 'DELIVERED' ? eligible.mul(order.commissionRate ?? 0).div(100).toFixed(2) : '0.00';
  return { id: order.id, number: order.orderNumber, status: order.status, rate: order.commissionRate,
    date: order.deliveredAt ?? order.placedAt, eligible, earned };
}
