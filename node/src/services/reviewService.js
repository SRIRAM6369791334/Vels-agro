import { getPrisma } from '../config/prismaClient.js';
import { ApiError } from '../utils/customerResponse.js';

/**
 * Product reviews (API-C023 to C027 + admin moderation).
 *
 * - Only a delivered order item can be reviewed, one review per order item (verified buyer).
 * - New and edited reviews wait for admin approval (set REVIEW_AUTO_APPROVE=true to skip).
 * - products.rating_avg / rating_count are kept in the same transaction, so listing
 *   screens read the rating from the product row instead of aggregating on every request.
 */

const autoApprove = () => process.env.REVIEW_AUTO_APPROVE === 'true';

function firstName(full) {
  return String(full ?? '').trim().split(/\s+/)[0] || 'Customer';
}

function serializeReview(r, { mine = false } = {}) {
  return {
    id: Number(r.id),
    productId: Number(r.productId),
    rating: r.rating,
    title: r.title ?? null,
    comment: r.comment ?? null,
    ...(mine ? { status: r.status } : { author: firstName(r.customer?.fullName) }),
    verifiedBuyer: true,
    helpful: Number(r.helpfulCount ?? 0),
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  };
}

/**
 * Lock the product row FIRST in every transaction that changes its rating. Reviews for the same
 * product then run one after another: no deadlock, and the recount sees every committed review.
 */
async function lockProduct(tx, productId) {
  if (typeof tx.$queryRaw === 'function') {
    await tx.$queryRaw`SELECT id FROM products WHERE id = ${BigInt(productId)} FOR UPDATE`;
  }
}

/** Same idea for helpful votes: one vote change per review at a time. */
async function lockReview(tx, reviewId) {
  if (typeof tx.$queryRaw === 'function') {
    await tx.$queryRaw`SELECT id FROM product_reviews WHERE id = ${BigInt(reviewId)} FOR UPDATE`;
  }
}

async function recalcProductRating(tx, productId) {
  const agg = await tx.productReview.aggregate({
    where: { productId: BigInt(productId), status: 'APPROVED' },
    _avg: { rating: true },
    _count: { _all: true },
  });
  await tx.product.update({
    where: { id: BigInt(productId) },
    data: {
      ratingAvg: Math.round((agg._avg.rating ?? 0) * 100) / 100,
      ratingCount: agg._count._all,
    },
  });
}

// ---------------------------------------------------------------------------
// Public / customer
// ---------------------------------------------------------------------------

export async function listProductReviews(productId, { page = 1, limit = 20 } = {}, prisma = getPrisma()) {
  const product = await prisma.product.findFirst({
    where: { id: BigInt(productId), deletedAt: null, isActive: true },
    select: { id: true, ratingAvg: true, ratingCount: true },
  });
  if (!product) throw new ApiError('NOT_FOUND');

  const where = { productId: product.id, status: 'APPROVED' };
  const [rows, distribution] = await Promise.all([
    prisma.productReview.findMany({
      where,
      include: { customer: { select: { fullName: true } } },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], // index (product_id, status, created_at)
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.productReview.groupBy({ by: ['rating'], where, _count: { _all: true } }),
  ]);

  const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const d of distribution) counts[d.rating] = d._count._all;
  const total = product.ratingCount;

  return {
    summary: { average: Number(product.ratingAvg), count: total, distribution: counts },
    items: rows.map((r) => serializeReview(r)),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

/** Own reviews + delivered items still waiting for a review ("Rate your purchase"). */
export async function myReviews(customerId, { page = 1, limit = 20 } = {}, prisma = getPrisma()) {
  const where = { order: { customerId: BigInt(customerId), status: 'DELIVERED' } };
  const [total, rows] = await Promise.all([
    prisma.orderItem.count({ where }),
    prisma.orderItem.findMany({
      where,
      select: {
        id: true,
        productId: true,
        productName: true,
        order: { select: { id: true, orderNumber: true, deliveredAt: true } },
        review: true,
      },
      orderBy: { id: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);
  return {
    items: rows.map((i) => ({
      orderItemId: Number(i.id),
      productId: Number(i.productId),
      productName: i.productName,
      orderId: Number(i.order.id),
      orderNumber: i.order.orderNumber,
      deliveredAt: i.order.deliveredAt?.toISOString() ?? null,
      review: i.review ? serializeReview(i.review, { mine: true }) : null,
    })),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

async function findReviewableItem(prisma, customerId, { orderItemId, productId }) {
  if (orderItemId) {
    const item = await prisma.orderItem.findFirst({
      where: { id: BigInt(orderItemId), order: { customerId: BigInt(customerId) } },
      select: { id: true, productId: true, order: { select: { status: true } }, review: { select: { id: true } } },
    });
    if (!item) throw new ApiError('NOT_FOUND');
    if (item.order.status !== 'DELIVERED') throw new ApiError('NOT_DELIVERED');
    if (item.review) throw new ApiError('ALREADY_EXISTS', null, null, 'You have already reviewed this item');
    return item;
  }
  // From the product page the app only knows the product: use the latest delivered, unreviewed purchase.
  const item = await prisma.orderItem.findFirst({
    where: { productId: BigInt(productId), order: { customerId: BigInt(customerId), status: 'DELIVERED' }, review: null },
    select: { id: true, productId: true },
    orderBy: { id: 'desc' },
  });
  if (item) return item;
  const any = await prisma.orderItem.findFirst({
    where: { productId: BigInt(productId), order: { customerId: BigInt(customerId) } },
    select: { order: { select: { status: true } }, review: { select: { id: true } } },
    orderBy: { id: 'desc' },
  });
  if (!any) throw new ApiError('FORBIDDEN', null, null, 'Only customers who bought this product can review it');
  if (any.review) throw new ApiError('ALREADY_EXISTS', null, null, 'You have already reviewed this product');
  throw new ApiError('NOT_DELIVERED');
}

export async function addReview(customerId, input, prisma = getPrisma()) {
  const item = await findReviewableItem(prisma, customerId, input);
  const status = autoApprove() ? 'APPROVED' : 'PENDING';
  const review = await prisma.$transaction(async (tx) => {
    await lockProduct(tx, item.productId);
    const row = await tx.productReview.create({
      data: {
        productId: item.productId,
        customerId: BigInt(customerId),
        orderItemId: item.id,
        rating: input.rating,
        title: input.title ?? null,
        comment: input.comment ?? null,
        status,
        ...(status === 'APPROVED' && { moderatedAt: new Date() }),
      },
    });
    if (status === 'APPROVED') await recalcProductRating(tx, item.productId);
    return row;
  });
  return { id: Number(review.id), status: review.status };
}

async function ownReview(prisma, customerId, id) {
  const row = await prisma.productReview.findFirst({ where: { id: BigInt(id), customerId: BigInt(customerId) } });
  if (!row) throw new ApiError('NOT_FOUND');
  return row;
}

export async function editReview(customerId, id, input, prisma = getPrisma()) {
  const existing = await ownReview(prisma, customerId, id);
  const status = autoApprove() ? 'APPROVED' : 'PENDING';
  const row = await prisma.$transaction(async (tx) => {
    await lockProduct(tx, existing.productId);
    const updated = await tx.productReview.update({
      where: { id: existing.id },
      data: {
        rating: input.rating,
        ...(input.title !== undefined && { title: input.title }),
        ...(input.comment !== undefined && { comment: input.comment }),
        status,
        moderatedAt: status === 'APPROVED' ? new Date() : null,
      },
    });
    if (existing.status === 'APPROVED' || status === 'APPROVED') await recalcProductRating(tx, existing.productId);
    return updated;
  });
  return { id: Number(row.id), status: row.status };
}

export async function deleteReview(customerId, id, prisma = getPrisma()) {
  const existing = await ownReview(prisma, customerId, id);
  await prisma.$transaction(async (tx) => {
    await lockProduct(tx, existing.productId);
    await tx.productReview.delete({ where: { id: existing.id } });
    if (existing.status === 'APPROVED') await recalcProductRating(tx, existing.productId);
  });
  return null;
}

// ---------------------------------------------------------------------------
// Admin moderation
// ---------------------------------------------------------------------------

export async function adminListReviews({ status, productId, page = 1, limit = 20 } = {}, prisma = getPrisma()) {
  const where = { ...(status && { status }), ...(productId && { productId: BigInt(productId) }) };
  const [total, rows] = await Promise.all([
    prisma.productReview.count({ where }),
    prisma.productReview.findMany({
      where,
      include: {
        customer: { select: { id: true, fullName: true } },
        product: { select: { id: true, name: true, sku: true } },
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);
  return {
    items: rows.map((r) => ({
      ...serializeReview(r, { mine: true }),
      customer: { id: Number(r.customer.id), fullName: r.customer.fullName },
      product: { id: Number(r.product.id), name: r.product.name, sku: r.product.sku },
    })),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export async function adminModerateReview(id, status, prisma = getPrisma()) {
  const existing = await prisma.productReview.findFirst({ where: { id: BigInt(id) } });
  if (!existing) throw new ApiError('NOT_FOUND');
  await prisma.$transaction(async (tx) => {
    await lockProduct(tx, existing.productId);
    await tx.productReview.update({ where: { id: existing.id }, data: { status, moderatedAt: new Date() } });
    if (existing.status !== status) await recalcProductRating(tx, existing.productId);
  });
  return { id: Number(existing.id), status };
}

// ---------------------------------------------------------------------------
// "Helpful" votes (app Reviews screen thumbs-up). One vote per customer per review.
// ---------------------------------------------------------------------------

async function approvedReviewOrThrow(db, reviewId) {
  const review = await db.productReview.findFirst({
    where: { id: BigInt(reviewId), status: 'APPROVED' },
    select: { id: true, customerId: true },
  });
  if (!review) throw new ApiError('NOT_FOUND');
  return review;
}

export async function markReviewHelpful(customerId, reviewId, prisma = getPrisma()) {
  return prisma.$transaction(async (tx) => {
    await lockReview(tx, reviewId);
    const review = await approvedReviewOrThrow(tx, reviewId);
    if (String(review.customerId) === String(customerId)) {
      throw new ApiError('FORBIDDEN', null, null, 'You cannot vote on your own review.');
    }
    const created = await tx.reviewHelpfulVote.createMany({
      data: [{ reviewId: review.id, customerId: BigInt(customerId) }],
      skipDuplicates: true,
    });
    const row = created.count > 0
      ? await tx.productReview.update({ where: { id: review.id }, data: { helpfulCount: { increment: 1 } }, select: { helpfulCount: true } })
      : await tx.productReview.findUnique({ where: { id: review.id }, select: { helpfulCount: true } });
    return { reviewId: Number(review.id), helpful: Number(row.helpfulCount), voted: true };
  });
}

export async function unmarkReviewHelpful(customerId, reviewId, prisma = getPrisma()) {
  return prisma.$transaction(async (tx) => {
    await lockReview(tx, reviewId);
    const review = await approvedReviewOrThrow(tx, reviewId);
    const removed = await tx.reviewHelpfulVote.deleteMany({ where: { reviewId: review.id, customerId: BigInt(customerId) } });
    const row = removed.count > 0
      ? await tx.productReview.update({ where: { id: review.id }, data: { helpfulCount: { decrement: 1 } }, select: { helpfulCount: true } })
      : await tx.productReview.findUnique({ where: { id: review.id }, select: { helpfulCount: true } });
    return { reviewId: Number(review.id), helpful: Math.max(0, Number(row.helpfulCount)), voted: false };
  });
}
