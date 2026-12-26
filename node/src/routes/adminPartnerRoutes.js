import express from 'express';
import { randomBytes } from 'node:crypto';
import { commissionEntry, decimal } from '../services/partnerCommission.js';
import { z } from 'zod';
import { authTightLimiter } from '../middlewares/securityLimits.js';
import { getActorMeta } from '../controllers/categoryController.js';
import { logAudit } from '../services/auditService.js';
import { authenticate, requireSuperAdmin, requirePermission } from '../middlewares/auth.js';
import { getPrisma } from '../config/prismaClient.js';
import { hashPassword } from '../utils/portalPassword.js';
import { sendSuccess, sendError } from '../utils/response.js';

const router = express.Router();
router.use(authenticate, (req, res, next) => { res.set('Cache-Control', 'private, no-store'); next(); });
const type = z.enum(['DEALER', 'MECHANIC']);
const fields = z.object({
  fullName: z.string().trim().min(2).max(150),
  email: z.string().trim().email().max(255).toLowerCase(),
  phone: z.string().trim().regex(/^\+?\d{10,15}$/),
  address: z.string().trim().min(3).max(255),
  area: z.string().trim().min(2).max(150),
  pincode: z.string().regex(/^\d{6}$/),
  gstin: z.string().trim().toUpperCase().regex(/^([A-Z0-9]{15})?$/).optional(),
});
const registration = fields.extend({
  partnerType: type, password: z.string().min(12).max(72).refine(v => Buffer.byteLength(v) <= 72),
});
const selectUser = { fullName: true, phone: true, email: true };
const include = { user: { select: selectUser }, _count: { select: {
  customers: { where: { deletedAt: null } }, orders: true,
} } };
const fail = (message, status = 409) => { throw Object.assign(new Error(message), { partnerStatus: status }); };
const serial = data => JSON.parse(JSON.stringify(data, (_, v) => typeof v === 'bigint' ? String(v) : v));

function endpoint(method, path, permission, handler, ...guards) {
  router[method](path, requirePermission(permission), ...guards, async (req, res) => {
    try {
      const id = req.params.id;
      if (id && !/^[1-9]\d{0,17}$/.test(id)) fail('Invalid partner ID.', 400);
      const data = await handler(getPrisma(), req, id && BigInt(id));
      return sendSuccess(res, 200, 'Success', serial(data));
    } catch (err) {
      if (err instanceof z.ZodError) {
        const issue = err.issues[0];
        return sendError(res, 400, issue.path.join('.') + ': ' + issue.message);
      }
      if (err.partnerStatus) return sendError(res, err.partnerStatus, err.message);
      if (err.code === 'P2002') return sendError(res, 409, 'Email, phone or payment reference already in use.');
      if (err.code === 'P2025') return sendError(res, 404, 'Partner not found.');
      if (err.code === 'P2034') return sendError(res, 409, 'Record changed. Refresh and retry.');
      console.error('Partner request failed', err.code || err.name);
      return sendError(res, 500, 'Could not process partner request.');
    }
  });
}

const passwordReset = z.strictObject({
  password: registration.shape.password.refine(value => value.trim().length >= 12, 'Use at least 12 non-padding characters'),
  email: fields.shape.email,
  partnerType: type,
});
endpoint('post', '/:id/reset-password', 'partners.update', async (db, req, id) => {
  const { password, email, partnerType } = passwordReset.parse(req.body);
  const passwordHash = await hashPassword(password);
  await db.$transaction(async tx => {
    const partner = await tx.partnerProfile.findUnique({
      where: { id }, select: { userId: true, partnerType: true, status: true },
    });
    if (!partner) fail('Partner not found.', 404);
    if (partner.status !== 'ACTIVE' || partner.partnerType !== partnerType) {
      fail('Only the selected active partner can be reset. Refresh and retry.');
    }
    const userId = partner.userId;
    const updated = await tx.user.updateMany({
      where: { id: userId, role: partnerType.toLowerCase(), email }, data: { passwordHash },
    });
    if (updated.count !== 1) fail('Partner details changed. Refresh and retry.');
    const now = new Date();
    await tx.userSession.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: now } });
    await tx.passwordResetRequest.updateMany({ where: { userId, usedAt: null }, data: { usedAt: now } });
  }, { isolationLevel: 'Serializable' });
  await logAudit({ ...getActorMeta(req), action: 'UPDATE', resource: 'partners',
    resourceId: String(id), payloadAfter: { passwordReset: true, partnerType } });
  return { passwordReset: true };
}, requireSuperAdmin, authTightLimiter);

endpoint('get', '/', 'partners.read', async db => db.partnerProfile.findMany({ include, orderBy: { id: 'desc' } }));
endpoint('post', '/', 'partners.create', async (db, req) => {
  const { fullName, phone, email, password, partnerType, ...profile } = registration.parse(req.body);
  return db.partnerProfile.create({
    data: {
      ...profile, partnerType, source: 'ADMIN', status: 'PENDING',
      user: { create: { fullName, phone, email, role: partnerType.toLowerCase(), passwordHash: await hashPassword(password) } },
    }, include,
  });
});
endpoint('patch', '/rates', 'commission.update', async (db, req) => {
  const rate = z.number().min(0).max(100).multipleOf(0.01);
  const rates = z.object({ DEALER: rate, MECHANIC: rate }).parse(req.body);
  return db.$transaction(Object.entries(rates).map(([partnerType, value]) =>
    db.partnerRate.update({ where: { partnerType }, data: { rate: value } })));
});
endpoint('patch', '/:id', 'partners.update', async (db, req, id) => {
  const { fullName, phone, email, ...profile } = fields.parse(req.body);
  return db.partnerProfile.update({
    where: { id }, data: { ...profile, user: { update: { fullName, phone, email } } }, include,
  });
});

const transitions = {
  approve: ['PENDING', 'ACTIVE'], reject: ['PENDING', 'REJECTED'],
  deactivate: ['ACTIVE', 'DEACTIVATED'], reactivate: ['DEACTIVATED', 'ACTIVE'],
  resubmit: ['REJECTED', 'PENDING'],
};
for (const [action, [from, status]] of Object.entries(transitions)) {
  endpoint('post', '/:id/' + action, from === 'PENDING' ? 'partners.approve' : 'partners.update',
    async (db, req, id) => db.$transaction(async tx => {
      const partner = await tx.partnerProfile.findUniqueOrThrow({ where: { id } });
      const data = { status, rejectionReason: action === 'reject' ? z.string().trim().min(2).max(255).parse(req.body?.reason) : null };
      if (status === 'ACTIVE') Object.assign(data, {
        referralCode: partner.referralCode || partner.partnerType[0] + randomBytes(6).toString('hex').toUpperCase(),
        approvedAt: new Date(), approvedByType: 'ADMIN', approvedById: BigInt(req.user.id),
      });
      const result = await tx.partnerProfile.updateMany({ where: { id, status: from }, data });
      if (!result.count) fail('This partner is no longer ' + from.toLowerCase() + '.');
      if (status !== 'ACTIVE') await tx.userSession.updateMany({
        where: { userId: partner.userId, revokedAt: null }, data: { revokedAt: new Date() },
      });
      return tx.partnerProfile.findUnique({ where: { id }, include });
    }));
}

endpoint('get', '/referrals', 'partners.read', async db => db.customer.findMany({
  where: { deletedAt: null, referrerPartnerId: { not: null } },
  select: {
    id: true, fullName: true, createdAt: true,
    referrer: { select: { referralCode: true, partnerType: true, user: { select: { fullName: true } } } },
    _count: { select: { orders: true } },
  }, orderBy: { id: 'desc' },
}));

async function ledger(db, id) {
  const rows = await db.partnerProfile.findMany({
    where: id ? { id } : { OR: [{ orders: { some: {} } }, { payouts: { some: {} } }] },
    select: { id: true, partnerType: true, user: { select: { fullName: true } },
      payouts: { orderBy: { id: 'desc' } },
      orders: { orderBy: { placedAt: 'desc' }, select: {
        id: true, orderNumber: true, status: true, placedAt: true, deliveredAt: true, commissionRate: true,
        itemsTotal: true, couponDiscountTotal: true, taxTotal: true,
        returnRequests: { where: { action: 'RETURN', status: { in: ['RECEIVED', 'REFUNDED'] } },
          select: { refundAmount: true, items: { select: { amount: true, orderItem: { select: { gstRate: true } } } } } },
      } },
    }, orderBy: { id: 'desc' },
  });
  return rows.map(row => {
    const orders = row.orders.map(commissionEntry);
    const earned = orders.reduce((sum, item) => sum.plus(item.earned), decimal(0));
    const paid = row.payouts.reduce((sum, item) => sum.plus(item.amount), decimal(0));
    return { ...row, orders, earned, paid, balance: earned.minus(paid) };
  });
}
endpoint('get', '/commissions', 'commission.read', async db => ({
  rates: await db.partnerRate.findMany({ orderBy: { partnerType: 'asc' } }), accounts: await ledger(db),
}));
endpoint('post', '/:id/payouts', 'commission.approve', async (db, req, id) => {
  const { amount, reference } = z.object({
    amount: z.string().regex(/^\d{1,12}(\.\d{1,2})?$/), reference: z.string().trim().min(3).max(80),
  }).parse(req.body);
  return db.$transaction(async tx => {
    const [account] = await ledger(tx, id);
    if (!account || !account.balance.gt(0) || !account.balance.eq(amount)) fail('Balance changed. Refresh before recording payment.');
    return tx.partnerPayout.create({ data: { partnerId: id, amount, reference, recordedBy: req.user.user_type + ':' + req.user.id } });
  }, { isolationLevel: 'Serializable' });
});
export default router;
