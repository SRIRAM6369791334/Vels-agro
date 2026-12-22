import crypto from 'node:crypto';
import { getPrisma } from '../config/prismaClient.js';
import { ApiError } from '../utils/customerResponse.js';
import { notifyCustomer, notifyEvent } from './notificationService.js';

/**
 * Return / Replace requests (app Order Details > "Return or replace").
 *
 * Flow:  REQUESTED -> APPROVED -> PICKED_UP -> RECEIVED -> REFUNDED | REPLACED
 *        REQUESTED -> REJECTED (admin) | CANCELLED (customer)
 *
 * - Only a DELIVERED order, inside each item's return window, with returnable items.
 * - One open request per order; the order row is locked (FOR UPDATE) while creating it.
 * - Refund amount is the price actually paid for the returned quantity (after coupon).
 * - Stock comes back when the parcel is RECEIVED. Refund money is sent by the admin
 *   (Razorpay dashboard / bank) and the reference is recorded here.
 */

const OPEN = ['REQUESTED', 'APPROVED', 'PICKED_UP', 'RECEIVED'];
const DAY = 24 * 60 * 60 * 1000;
const round2 = (n) => Math.round(Number(n) * 100) / 100;

const ADMIN_TRANSITIONS = {
  REQUESTED: ['APPROVED', 'REJECTED'],
  APPROVED: ['PICKED_UP', 'REJECTED'],
  PICKED_UP: ['RECEIVED'],
  RECEIVED: ['REFUNDED', 'REPLACED'],
};

const CUSTOMER_MESSAGES = {
  APPROVED: ['Return approved', 'Your return request {n} is approved. Pickup will be scheduled within 48 hours.'],
  REJECTED: ['Return request declined', 'Your return request {n} was declined. {note}'],
  PICKED_UP: ['Return picked up', 'We have picked up the items for return request {n}.'],
  RECEIVED: ['Return received', 'We received your returned items ({n}). Quality check is done.'],
  REFUNDED: ['Refund processed', 'Refund of ₹{amount} for {n} has been sent to your original payment method.'],
  REPLACED: ['Replacement shipped', 'Your replacement for {n} is on the way.'],
};

function returnNumber(now = new Date()) {
  const ymd = now.toISOString().slice(0, 10).replace(/-/g, '');
  return `RET-${ymd}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

export function serializeReturn(r) {
  return {
    id: Number(r.id),
    returnNumber: r.returnNumber,
    orderId: Number(r.orderId),
    ...(r.order && { orderNumber: r.order.orderNumber }),
    action: r.action,
    reason: r.reason,
    comments: r.comments ?? null,
    status: r.status,
    refundAmount: r.refundAmount != null ? round2(r.refundAmount) : null,
    refundStatus: r.refundStatus ?? null,
    refundReference: r.refundReference ?? null,
    adminNote: r.adminNote ?? null,
    items: Array.isArray(r.items)
      ? r.items.map((i) => ({
          orderItemId: Number(i.orderItemId),
          productName: i.orderItem?.productName ?? null,
          quantity: Number(i.quantity),
          amount: round2(i.amount),
        }))
      : [],
    createdAt: r.createdAt.toISOString(),
    decidedAt: r.decidedAt ? r.decidedAt.toISOString() : null,
    completedAt: r.completedAt ? r.completedAt.toISOString() : null,
  };
}

const returnInclude = {
  order: { select: { orderNumber: true } },
  items: { include: { orderItem: { select: { productName: true } } }, orderBy: { id: 'asc' } },
};

// ---------------------------------------------------------------------------
// Customer
// ---------------------------------------------------------------------------

export async function createReturn(customerId, orderId, input, prisma = getPrisma()) {
  const result = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM orders WHERE id = ${BigInt(orderId)} AND customer_id = ${BigInt(customerId)} FOR UPDATE`;
    const order = await tx.order.findFirst({
      where: { id: BigInt(orderId), customerId: BigInt(customerId) },
      include: { items: { orderBy: { id: 'asc' } } },
    });
    if (!order) throw new ApiError('NOT_FOUND', null, null, 'Order not found.');
    if (order.status !== 'DELIVERED' || !order.deliveredAt) {
      throw new ApiError('INVALID_STATE', null, null, 'Only delivered orders can be returned.');
    }
    const open = await tx.returnRequest.findFirst({
      where: { orderId: order.id, status: { in: [...OPEN, 'REFUNDED', 'REPLACED'] } },
      select: { returnNumber: true },
    });
    if (open) throw new ApiError('ALREADY_EXISTS', null, null, `Return ${open.returnNumber} already exists for this order.`);

    const now = Date.now();
    const byId = new Map(order.items.map((i) => [String(i.id), i]));
    const wanted = input.items?.length
      ? input.items.map((w) => ({ item: byId.get(String(w.orderItemId)), quantity: w.quantity, orderItemId: w.orderItemId }))
      : order.items.map((i) => ({ item: i, quantity: Number(i.quantity) - Number(i.cancelledQuantity || 0), orderItemId: Number(i.id) }));

    const lines = [];
    for (const w of wanted) {
      if (!w.item) throw new ApiError('VALIDATION_FAILED', [{ field: 'items', message: `Item ${w.orderItemId} is not in this order` }]);
      const available = Number(w.item.quantity) - Number(w.item.cancelledQuantity || 0);
      if (w.quantity < 1 || w.quantity > available) {
        throw new ApiError('VALIDATION_FAILED', [{ field: 'items', message: `Quantity for ${w.item.productName} must be 1 to ${available}` }]);
      }
      const windowDays = w.item.returnWindowDays;
      if (windowDays == null || windowDays <= 0) {
        if (input.items?.length) throw new ApiError('INVALID_STATE', null, null, `${w.item.productName} is not returnable.`);
        continue; // whole-order request: skip non-returnable lines
      }
      if (now > new Date(order.deliveredAt).getTime() + windowDays * DAY) {
        if (input.items?.length) throw new ApiError('INVALID_STATE', null, null, `Return window for ${w.item.productName} has closed.`);
        continue;
      }
      const unitPaid = Number(w.item.lineTotal) / Number(w.item.quantity);
      lines.push({ orderItemId: w.item.id, quantity: w.quantity, amount: round2(unitPaid * w.quantity) });
    }
    if (lines.length === 0) {
      throw new ApiError('INVALID_STATE', null, null, 'No items in this order can be returned now.');
    }

    const refundAmount = input.action === 'RETURN' ? round2(lines.reduce((sum, l) => sum + l.amount, 0)) : null;
    const created = await tx.returnRequest.create({
      data: {
        returnNumber: returnNumber(),
        orderId: order.id,
        customerId: BigInt(customerId),
        action: input.action,
        reason: input.reason,
        comments: input.comments ?? null,
        refundAmount,
        refundStatus: refundAmount != null ? 'PENDING' : null,
        items: { create: lines },
      },
      include: returnInclude,
    });
    await tx.orderStatusHistory.create({
      data: {
        orderId: order.id,
        fromStatus: order.status,
        toStatus: order.status,
        note: `${input.action === 'REPLACE' ? 'Replacement' : 'Return'} requested (${created.returnNumber}): ${input.reason}`,
        changedByType: 'CUSTOMER',
        changedById: BigInt(customerId),
      },
    });
    return created;
  });
  const label = input.action === 'REPLACE' ? 'Replacement' : 'Return';
  await notifyEvent(prisma, customerId, 'ORDER', label + ' requested',
    `We received your request ${result.returnNumber}.`, result.orderId);
  return serializeReturn(result);
}

export async function listMyReturns(customerId, { page = 1, limit = 20 } = {}, prisma = getPrisma()) {
  const where = { customerId: BigInt(customerId) };
  const [total, rows] = await Promise.all([
    prisma.returnRequest.count({ where }),
    prisma.returnRequest.findMany({
      where,
      include: returnInclude,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], // index (customer_id, created_at)
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);
  return { items: rows.map(serializeReturn), meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } };
}

export async function getMyReturn(customerId, returnId, prisma = getPrisma()) {
  const row = await prisma.returnRequest.findFirst({
    where: { id: BigInt(returnId), customerId: BigInt(customerId) },
    include: returnInclude,
  });
  if (!row) throw new ApiError('NOT_FOUND');
  return serializeReturn(row);
}

export async function cancelMyReturn(customerId, returnId, prisma = getPrisma()) {
  const updated = await prisma.returnRequest.updateMany({
    where: { id: BigInt(returnId), customerId: BigInt(customerId), status: 'REQUESTED' },
    data: { status: 'CANCELLED', refundStatus: null, completedAt: new Date() },
  });
  if (updated.count === 0) {
    const exists = await prisma.returnRequest.findFirst({ where: { id: BigInt(returnId), customerId: BigInt(customerId) }, select: { id: true } });
    if (!exists) throw new ApiError('NOT_FOUND');
    throw new ApiError('INVALID_STATE', null, null, 'This return can no longer be cancelled.');
  }
  const result = await getMyReturn(customerId, returnId, prisma);
  await notifyEvent(prisma, customerId, 'ORDER', 'Request cancelled',
    `Your request ${result.returnNumber} was cancelled.`, result.orderId);
  return result;
}

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------

export async function adminListReturns({ page = 1, limit = 20, status } = {}, prisma = getPrisma()) {
  const where = status ? { status } : {};
  const [total, rows] = await Promise.all([
    prisma.returnRequest.count({ where }),
    prisma.returnRequest.findMany({
      where,
      include: { ...returnInclude, customer: { select: { id: true, fullName: true, mobile: true } } },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], // index (status, created_at)
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);
  return {
    items: rows.map((r) => ({
      ...serializeReturn(r),
      customer: r.customer ? { id: Number(r.customer.id), fullName: r.customer.fullName, mobile: r.customer.mobile } : null,
    })),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

/** Moves a return one step forward. RECEIVED puts stock back; REFUNDED records the refund reference. */
export async function adminUpdateReturn(returnId, { status, note, refundReference, refundAmount }, actor, prisma = getPrisma()) {
  const row = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM return_requests WHERE id = ${BigInt(returnId)} FOR UPDATE`;
    const current = await tx.returnRequest.findFirst({
      where: { id: BigInt(returnId) },
      include: { items: { include: { orderItem: { select: { productId: true, productName: true } } } }, order: { select: { orderNumber: true } } },
    });
    if (!current) throw new ApiError('NOT_FOUND');
    if (!(ADMIN_TRANSITIONS[current.status] ?? []).includes(status)) {
      throw new ApiError('INVALID_STATE', null, null, `Cannot move a ${current.status} return to ${status}.`);
    }
    if (status === 'REFUNDED' && current.action !== 'RETURN') {
      throw new ApiError('INVALID_STATE', null, null, 'A replacement request cannot be refunded; use REPLACED.');
    }
    if (status === 'REPLACED' && current.action !== 'REPLACE') {
      throw new ApiError('INVALID_STATE', null, null, 'A return request must be completed as REFUNDED.');
    }

    if (status === 'RECEIVED') {
      for (const item of current.items) {
        const productId = item.orderItem.productId;
        const before = await tx.product.findUnique({ where: { id: productId }, select: { stockQty: true } });
        await tx.product.update({ where: { id: productId }, data: { stockQty: { increment: item.quantity } } });
        await tx.stockMovement.create({
          data: {
            productId,
            movementType: 'RETURN_RESTOCK',
            quantityChange: item.quantity,
            balanceBefore: Number(before?.stockQty ?? 0),
            balanceAfter: Number(before?.stockQty ?? 0) + item.quantity,
            reason: `Returned in ${current.returnNumber}`,
            reference: current.returnNumber,
            createdByType: 'USER',
            createdById: actor?.userId != null ? BigInt(actor.userId) : null,
          },
        });
      }
    }

    const now = new Date();
    const finalAmount = refundAmount != null ? round2(Math.min(refundAmount, Number(current.refundAmount ?? refundAmount))) : current.refundAmount;
    return tx.returnRequest.update({
      where: { id: current.id },
      data: {
        status,
        ...(note !== undefined && { adminNote: note }),
        ...(['APPROVED', 'REJECTED'].includes(status) && { decidedAt: now }),
        ...(status === 'REJECTED' && { refundStatus: null, completedAt: now }),
        ...(status === 'REFUNDED' && { refundStatus: 'REFUNDED', refundReference, refundAmount: finalAmount, completedAt: now }),
        ...(status === 'REPLACED' && { completedAt: now }),
      },
      include: returnInclude,
    });
  });

  const message = CUSTOMER_MESSAGES[row.status];
  if (message) {
    const fill = (t) =>
      t.replace('{n}', row.returnNumber).replace('{amount}', String(round2(row.refundAmount ?? 0))).replace('{note}', row.adminNote ?? '').trim();
    notifyCustomer(row.customerId, {
      type: row.status === 'REFUNDED' ? 'PAYMENT' : 'ORDER',
      title: message[0],
      body: fill(message[1]),
      referenceType: 'ORDER',
      referenceId: row.orderId,
    }, prisma).catch((err) => console.warn('[returns] notify failed:', err?.message));
  }
  return serializeReturn(row);
}
