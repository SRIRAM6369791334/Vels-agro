import test from 'node:test';
import assert from 'node:assert/strict';
import { commissionEntry, decimal } from '../src/services/partnerCommission.js';

const order = {
  status: 'DELIVERED', commissionRate: decimal(3), itemsTotal: decimal(1280),
  couponDiscountTotal: decimal(100), taxTotal: decimal(180), shippingCharge: decimal(50), returnRequests: [],
};
test('Commission excludes discounts, GST and shipping and uses the order rate', () => {
  assert.equal(commissionEntry(order).earned, '30.00');
  assert.equal(commissionEntry({...order,commissionRate:decimal('2.25')}).earned, '22.50');
});
test('Undelivered and cancelled orders do not earn commission', () => {
  for (const status of ['PLACED','SHIPPED','CANCELLED']) assert.equal(commissionEntry({...order,status}).earned, '0.00');
});
test('Net returns reduce earnings without producing negative order earnings', () => {
  const returned = amount => ({refundAmount:decimal(amount), items:[{amount:decimal(amount),orderItem:{gstRate:decimal(18)}}]});
  assert.equal(commissionEntry({...order,returnRequests:[returned(590)]}).earned,'15.00');
  assert.equal(commissionEntry({...order,returnRequests:[returned(1180)]}).earned,'0.00');
});
