import express from 'express';
import { z } from 'zod';
import { authenticate, requirePermission } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { getPrisma } from '../config/prismaClient.js';
import { sendSuccess, sendError } from '../utils/response.js';

const router = express.Router();
const query = z.object({
  page: z.coerce.number().int().min(1).max(1000000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
  filter: z.enum(['all', 'active', 'verified', 'ordered']).default('all'),
  search: z.string().trim().max(150).default(''),
});

router.get('/', authenticate, requirePermission('customers.read'), validate(query, 'query'), async (req, res) => {
  res.set('Cache-Control', 'private, no-store');
  try {
    const db = getPrisma();
    const { page, limit, filter, search } = req.valid.query;
    const base = { deletedAt: null };
    const filters = {
      all: {},
      active: { status: 'ACTIVE' },
      verified: { OR: [{ mobileVerifiedAt: { not: null } }, { emailVerifiedAt: { not: null } }] },
      ordered: { orders: { some: {} } },
    };
    const match = search ? { OR: [
      ...['fullName', 'mobile', 'email', 'businessName'].map(key => ({ [key]: { contains: search } })),
      ...(/^[1-9]\d{0,17}$/.test(search) ? [{ id: BigInt(search) }] : []),
    ] } : {};
    const where = { ...base, AND: [filters[filter], match] };
    const [rows, total, all, active, verified, ordered] = await db.$transaction([
      db.customer.findMany({
        where, orderBy: { id: 'desc' }, skip: (page - 1) * limit, take: limit,
        select: {
          id: true, fullName: true, email: true, mobile: true, status: true, businessName: true,
          mobileVerifiedAt: true, emailVerifiedAt: true, createdAt: true,
          addresses: {
            where: { deletedAt: null }, orderBy: [{ isDefault: 'desc' }, { id: 'desc' }], take: 1,
            select: { cityDistrict: true, state: true },
          },
          _count: { select: { orders: true } },
        },
      }),
      db.customer.count({ where }),
      ...Object.values(filters).map(f => db.customer.count({ where: { ...base, ...f } })),
    ]);
    const items = rows.map(({ id, addresses, _count, mobileVerifiedAt, emailVerifiedAt, ...profile }) => ({
      ...profile, id: String(id), location: addresses[0] ?? null, orders: _count.orders,
      mobileVerified: !!mobileVerifiedAt, emailVerified: !!emailVerifiedAt,
    }));
    return sendSuccess(res, 200, 'Customer directory loaded.', { items, total, counts: { all, active, verified, ordered } });
  } catch (error) {
    console.error('Customer directory query failed', error.code);
    return sendError(res, 500, 'Could not load customers.');
  }
});
const customerId = z.object({
  id: z.string().regex(/^[1-9]\d{0,19}$/).refine(id => id.length < 20 || id <= '18446744073709551615'),
});

router.get('/:id/orders', authenticate, requirePermission('customers.read'), requirePermission('orders.read'),
  validate(customerId, 'params'), validate(query.pick({ page: true, limit: true }), 'query'), async (req, res) => {
    res.set('Cache-Control', 'private, no-store');
    try {
      const { page, limit } = req.valid.query;
      const customer = await getPrisma().customer.findFirst({
        where: { id: BigInt(req.valid.params.id), deletedAt: null },
        select: {
          _count: { select: { orders: true } },
          orders: {
            orderBy: [{ placedAt: 'desc' }, { id: 'desc' }],
            skip: (page - 1) * limit, take: limit,
            select: {
              id: true, orderNumber: true, placedAt: true, status: true, paymentMethod: true, grandTotal: true,
              items: { orderBy: { id: 'asc' }, select: { productName: true, quantity: true } },
            },
          },
        },
      });
      if (!customer) return sendError(res, 404, 'Customer not found.');
      return sendSuccess(res, 200, 'Order history loaded.', { orders: customer.orders.map(order => ({ ...order, id: String(order.id) })), total: customer._count.orders });
    } catch (error) {
      console.error('Customer order history failed', error.code);
      return sendError(res, 500, 'Could not load order history.');
    }
  });

export default router;
