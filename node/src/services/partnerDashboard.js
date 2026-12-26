import { getPrisma } from '../config/prismaClient.js';
import { portalUnauthorized } from '../utils/portalErrors.js';
import { commissionEntry, decimal } from './partnerCommission.js';

// Only use the identity verified by the session middleware. The browser cannot select a partner.
export async function partnerDashboard({ id: userId, role }) {
  const dealer = role === 'dealer';
  const db = getPrisma();
  const profile = await db.partnerProfile.findFirst({
    where: { userId, status: 'ACTIVE', partnerType: role.toUpperCase(), user: { role } },
    select: {
      address: true, area: true, pincode: true, gstin: true, approvedAt: true, referralCode: true,
      user: { select: {
        settlementAccounts: { select: { bankName: true, branch: true, accountType: true } },
        ...(dealer && {
          dealership: { select: { tradeName: true, dealerCode: true, city: true, state: true } },
          salesTargets: { select: { period: true, targetAmount: true } },
        }),
      } },
      ...(dealer && { assignments: {
        orderBy: { assignedAt:'desc' },
        where:{decision:{not:"REJECTED"}}, select: { decision:true,assignedAt:true, order:{ select:{
          orderNumber:true, placedAt:true, status:true, grandTotal:true, paymentMethod:true,
          shipName:true, shipPhone:true, shipAddressLine:true, shipArea:true, shipCityDistrict:true, shipState:true, shipPincode:true,
          items:{select:{productName:true,quantity:true,lineTotal:true,sku:true},orderBy:{id:'asc'}},
        } } },
      } }),
      customers: {
        where: { deletedAt: null }, orderBy: { createdAt: 'desc' },
        select: { id: true, createdAt: true, ...(dealer && { fullName: true, mobile: true, email: true, businessName: true }) },
      },
      orders: {
        orderBy: [{ placedAt: 'desc' }, { id: 'desc' }],
        select: {
          orderNumber: true, customerId: true, placedAt: true, deliveredAt: true, status: true,
          grandTotal: true, commissionRate: true, itemsTotal: true, couponDiscountTotal: true, taxTotal: true,
          items: { select: { productName: true, quantity: true, lineTotal: true }, orderBy: { id: 'asc' } },
          returnRequests: { where: { action: 'RETURN', status: { in: ['RECEIVED', 'REFUNDED'] } },
            select: { refundAmount: true, items: { select: { amount: true, orderItem: { select: { gstRate: true } } } } } },
        },
      },
      payouts: { orderBy: { paidAt: 'desc' }, select: { reference: true, amount: true, paidAt: true } },
    },
  });
  if (!profile) throw portalUnauthorized('Partner access is no longer active.');
  const { user, customers, orders, payouts, assignments, ...registration } = profile;
  const rate = await db.partnerRate.findUniqueOrThrow({ where: { partnerType: role.toUpperCase() } });
  const byCustomer = new Map(customers.map(({ id, ...c }) => [String(id), {
    ...c, ...(dealer && { id: String(id) }), orders: 0, delivered: 0,
  }]));
  let earned = decimal(0);
  const history = orders.map(order => {
    const customer = byCustomer.get(String(order.customerId));
    if (customer) {
      customer.orders++;
      if (order.status === 'DELIVERED') customer.delivered++;
    }
    const entry = commissionEntry(order);
    earned = earned.plus(entry.earned);
    return {
      number: order.orderNumber, placedAt: order.placedAt, deliveredAt: order.deliveredAt,
      status: order.status, total: order.grandTotal, items: order.items,
      rate: entry.rate, eligible: entry.eligible, commission: entry.earned,
      ...(dealer && customer && { customer: customer.fullName, customerId: customer.id }),
    };
  });
  const paid = payouts.reduce((sum, payout) => sum.plus(payout.amount), decimal(0));
  return {
    ...(dealer && { assignedOrders: assignments.map(({decision,assignedAt,order:o})=>({ decision,
      assignedAt, number:o.orderNumber, placedAt:o.placedAt, status:o.status, total:o.grandTotal,
      items:o.items, paymentMethod:o.paymentMethod, customer:o.shipName,
      ...(o.status !== 'CANCELLED' && { phone:o.shipPhone, address:[o.shipAddressLine,o.shipArea,o.shipCityDistrict,o.shipState,o.shipPincode].filter(Boolean).join(', ') }),
    })) }),
    userId, registration, ...user, rate: rate.rate, customers: [...byCustomer.values()],
    orders: history, payouts, earned, paid, balance: earned.minus(paid),
  };
}
