import { getPrisma } from '../config/prismaClient.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { logAudit } from '../services/auditService.js';
import { getActorMeta } from './categoryController.js';
import { getActorFromRequest, getCart } from '../services/cartWishlistService.js';

function round2(n) {
  return Number(Number(n || 0).toFixed(2));
}

export const couponSelect = {
  id: true,
  code: true,
  title: true,
  description: true,
  discountType: true,
  discountValue: true,
  minOrderAmount: true,
  maxDiscountAmount: true,
  audience: true,
  customerId: true,
  customer: { select: { id: true, fullName: true, mobile: true, email: true } },
  partnerId: true,
  partner: { select: { id: true, referralCode: true, partnerType: true } },
  categoryId: true,
  category: { select: { id: true, name: true, slug: true } },
  productId: true,
  product: { select: { id: true, sku: true, name: true, slug: true } },
  usageLimitTotal: true,
  usageLimitPerCustomer: true,
  startsAt: true,
  endsAt: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  _count: { select: { redemptions: { where: { releasedAt: null } } } },
};

export function serializeCoupon(row, { includeAdminRelations = false } = {}) {
  const now = Date.now();
  const startsMs = new Date(row.startsAt).getTime();
  const endsMs = new Date(row.endsAt).getTime();
  let status = 'active';
  if (!row.isActive) status = 'inactive';
  else if (now < startsMs) status = 'upcoming';
  else if (now > endsMs) status = 'expired';

  return {
    id: Number(row.id),
    code: row.code,
    title: row.title,
    description: row.description ?? null,
    discountType: row.discountType,
    discountValue: round2(row.discountValue),
    minOrderAmount: round2(row.minOrderAmount),
    maxDiscountAmount: row.maxDiscountAmount != null ? round2(row.maxDiscountAmount) : null,
    // Mobile app names (Coupon model: type percent | flat | freeShipping, value, minOrder, maxDiscount, validTill)
    type: row.discountType === 'PERCENT' ? 'percent' : row.discountType === 'FREE_SHIPPING' ? 'freeShipping' : 'flat',
    value: round2(row.discountValue),
    minOrder: round2(row.minOrderAmount),
    maxDiscount: row.maxDiscountAmount != null ? round2(row.maxDiscountAmount) : null,
    validTill: new Date(row.endsAt).toISOString(),
    audience: row.audience,
    customerId: row.customerId ? Number(row.customerId) : null,
    partnerId: row.partnerId ? Number(row.partnerId) : null,
    categoryId: row.categoryId ? Number(row.categoryId) : null,
    categoryName: row.category?.name ?? null,
    productId: row.productId ? Number(row.productId) : null,
    productName: row.product?.name ?? null,
    usageLimitTotal: row.usageLimitTotal ?? null,
    usageLimitPerCustomer: row.usageLimitPerCustomer,
    usedCount: row._count?.redemptions ?? 0,
    startsAt: new Date(row.startsAt).toISOString(),
    endsAt: new Date(row.endsAt).toISOString(),
    isActive: Boolean(row.isActive),
    status,
    ...(includeAdminRelations && {
      customer: row.customer
        ? {
            id: Number(row.customer.id),
            fullName: row.customer.fullName,
            mobile: row.customer.mobile,
            email: row.customer.email,
          }
        : null,
      partner: row.partner
        ? {
            id: Number(row.partner.id),
            referralCode: row.partner.referralCode,
            partnerType: row.partner.partnerType,
          }
        : null,
    }),
    createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : null,
    updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : null,
  };
}

export async function evaluateCoupon(
  prisma,
  { code, customerId = null, cartState = null, explicitSubtotal = undefined }
) {
  const normalizedCode = String(code || '').trim().toUpperCase();
  const coupon = await prisma.coupon.findFirst({
    where: { code: normalizedCode, deletedAt: null },
    select: couponSelect,
  });

  if (!coupon || !coupon.isActive) {
    return { valid: false, statusCode: 404, message: 'Coupon code not found or is inactive.' };
  }

  const now = new Date();
  if (now < new Date(coupon.startsAt)) {
    return { valid: false, statusCode: 422, message: 'This coupon is not active yet.' };
  }
  if (now > new Date(coupon.endsAt)) {
    return { valid: false, statusCode: 422, message: 'This coupon has expired.' };
  }

  if (coupon.customerId && (!customerId || BigInt(customerId) !== coupon.customerId)) {
    return { valid: false, statusCode: 422, message: 'Coupon code is not valid for your account.' };
  }

  if (coupon.audience === 'CUSTOMER' && !customerId) {
    return { valid: false, statusCode: 422, message: 'Please sign in to apply this customer coupon.' };
  }

  if (coupon.audience === 'PARTNER_REFERRALS') {
    if (!customerId) {
      return { valid: false, statusCode: 422, message: 'Please sign in with an eligible referral account.' };
    }
    const cust = await prisma.customer.findUnique({
      where: { id: BigInt(customerId) },
      select: { referrerPartnerId: true },
    });
    if (!cust?.referrerPartnerId) {
      return { valid: false, statusCode: 422, message: 'This coupon is valid only for partner referral customers.' };
    }
    if (coupon.partnerId && coupon.partnerId !== cust.referrerPartnerId) {
      return { valid: false, statusCode: 422, message: 'This coupon is valid only for a specific partner referral.' };
    }
  }

  if (coupon.usageLimitTotal != null) {
    const totalUsed = await prisma.couponRedemption.count({
      where: { couponId: coupon.id, releasedAt: null },
    });
    if (totalUsed >= coupon.usageLimitTotal) {
      return { valid: false, statusCode: 422, message: 'Coupon redemption limit has been reached.' };
    }
  }

  if (customerId) {
    const customerUsed = await prisma.couponRedemption.count({
      where: { couponId: coupon.id, customerId: BigInt(customerId), releasedAt: null },
    });
    if (customerUsed >= coupon.usageLimitPerCustomer) {
      return {
        valid: false,
        statusCode: 422,
        message: 'You have already reached the usage limit for this coupon.',
      };
    }
  }

  let eligibleSubtotal = 0;
  let totalCartSubtotal = 0;

  if (cartState && Array.isArray(cartState.items) && cartState.items.length > 0) {
    totalCartSubtotal = round2(cartState.itemsTotal);
    const matchingItems = cartState.items.filter((item) => {
      if (!item.isAvailable || item.effectiveQuantity <= 0 || !item.product) return false;
      if (coupon.productId && Number(item.product.id) !== Number(coupon.productId)) return false;
      if (coupon.categoryId && Number(item.product.categoryId) !== Number(coupon.categoryId)) return false;
      return true;
    });
    eligibleSubtotal = round2(matchingItems.reduce((sum, item) => sum + Number(item.lineTotal || 0), 0));
    if ((coupon.productId || coupon.categoryId) && eligibleSubtotal <= 0) {
      return {
        valid: false,
        statusCode: 422,
        message: 'None of the items in your cart qualify for this coupon.',
      };
    }
  } else if (explicitSubtotal !== undefined) {
    eligibleSubtotal = round2(explicitSubtotal);
    totalCartSubtotal = eligibleSubtotal;
  } else {
    return {
      valid: false,
      statusCode: 422,
      message: 'Your cart is empty. Add items or provide a subtotal to validate a coupon.',
    };
  }

  const minOrder = round2(coupon.minOrderAmount);
  if (eligibleSubtotal < minOrder) {
    return {
      valid: false,
      statusCode: 422,
      message: `Minimum qualifying order amount of ₹${minOrder.toFixed(2)} is required for ${coupon.code}.`,
    };
  }

  const val = round2(coupon.discountValue);
  const freeShipping = coupon.discountType === 'FREE_SHIPPING';
  // FREE_SHIPPING takes nothing off the items; checkout makes the shipping charge 0.
  let discountAmount = freeShipping ? 0 : coupon.discountType === 'PERCENT' ? round2((eligibleSubtotal * val) / 100) : val;
  if (coupon.maxDiscountAmount != null) {
    discountAmount = Math.min(discountAmount, round2(coupon.maxDiscountAmount));
  }
  discountAmount = round2(Math.min(discountAmount, eligibleSubtotal));

  const finalTotal = round2(Math.max(0, totalCartSubtotal - discountAmount));

  return {
    valid: true,
    code: coupon.code,
    title: coupon.title,
    discountType: coupon.discountType,
    discountValue: val,
    eligibleSubtotal,
    cartSubtotal: totalCartSubtotal,
    discountAmount,
    freeShipping,
    finalTotal,
    coupon: serializeCoupon(coupon),
  };
}

// =========================================================================
// PUBLIC / CUSTOMER COUPON ENDPOINTS
// =========================================================================

export async function listPublicCoupons(req, res) {
  try {
    const prisma = getPrisma();
    const now = new Date();
    const customerId = req.customer?.id ? BigInt(req.customer.id) : null;
    let referrerPartnerId = null;
    if (customerId && typeof prisma.customer?.findUnique === 'function') {
      const cust = await prisma.customer.findUnique({
        where: { id: customerId },
        select: { referrerPartnerId: true },
      });
      referrerPartnerId = cust?.referrerPartnerId ?? null;
    }

    const where = {
      deletedAt: null,
      isActive: true,
      startsAt: { lte: now },
      endsAt: { gte: now },
      OR: [
        { customerId: null },
        ...(customerId ? [{ customerId }] : []),
      ],
    };

    const rows = await prisma.coupon.findMany({
      where,
      select: couponSelect,
      orderBy: [{ discountValue: 'desc' }, { id: 'desc' }],
    });

    const visible = rows.filter((r) => {
      if (r.customerId && (!customerId || BigInt(r.customerId) !== customerId)) return false;
      if (r.audience === 'CUSTOMER' && !customerId) return false;
      if (r.audience === 'PARTNER_REFERRALS') {
        if (!customerId || !referrerPartnerId) return false;
        if (r.partnerId && BigInt(r.partnerId) !== BigInt(referrerPartnerId)) return false;
      }
      return true;
    });

    return sendSuccess(
      res,
      200,
      'Active coupons fetched successfully.',
      visible.map((r) => serializeCoupon(r))
    );
  } catch (err) {
    console.error('listPublicCoupons error:', err);
    return sendError(res, 500, 'Failed to fetch active coupons.');
  }
}

export async function validatePublicCoupon(req, res) {
  try {
    const prisma = getPrisma();
    const { code, subtotal } = req.valid?.body ?? req.body;
    const actor = getActorFromRequest(req);
    const cartState = actor ? await getCart(actor, prisma) : null;

    const evaluation = await evaluateCoupon(prisma, {
      code,
      customerId: actor?.customerId ?? null,
      cartState,
      explicitSubtotal: subtotal,
    });

    if (!evaluation.valid) {
      return sendError(res, evaluation.statusCode || 422, evaluation.message);
    }

    return sendSuccess(res, 200, 'Coupon is valid.', evaluation);
  } catch (err) {
    console.error('validatePublicCoupon error:', err);
    return sendError(res, 500, 'Failed to validate coupon.');
  }
}

// =========================================================================
// ADMIN COUPON CRUD
// =========================================================================

export async function listAdminCoupons(req, res) {
  try {
    const prisma = getPrisma();
    const { search, isActive, audience } = req.query;

    const where = { deletedAt: null };
    if (isActive === 'true' || isActive === 'false') where.isActive = isActive === 'true';
    if (audience && ['ALL', 'CUSTOMER', 'PARTNER_REFERRALS'].includes(String(audience))) {
      where.audience = String(audience);
    }
    if (search && String(search).trim()) {
      const q = String(search).trim();
      where.OR = [{ code: { contains: q } }, { title: { contains: q } }, { description: { contains: q } }];
    }

    const rows = await prisma.coupon.findMany({
      where,
      select: couponSelect,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    });

    return sendSuccess(
      res,
      200,
      'Coupons fetched successfully.',
      rows.map((r) => serializeCoupon(r, { includeAdminRelations: true }))
    );
  } catch (err) {
    console.error('listAdminCoupons error:', err);
    return sendError(res, 500, 'Failed to fetch coupons.');
  }
}

export async function getAdminCouponById(req, res) {
  try {
    const prisma = getPrisma();
    const id = BigInt(req.params.id);
    const row = await prisma.coupon.findFirst({
      where: { id, deletedAt: null },
      select: couponSelect,
    });
    if (!row) return sendError(res, 404, 'Coupon not found.');
    return sendSuccess(
      res,
      200,
      'Coupon fetched successfully.',
      serializeCoupon(row, { includeAdminRelations: true })
    );
  } catch (err) {
    console.error('getAdminCouponById error:', err);
    return sendError(res, 500, 'Failed to fetch coupon.');
  }
}

export async function createCoupon(req, res) {
  try {
    const prisma = getPrisma();
    const body = req.body;

    const duplicate = await prisma.coupon.findFirst({
      where: { code: body.code, deletedAt: null },
      select: { id: true },
    });
    if (duplicate) {
      return sendError(res, 409, `A coupon with code "${body.code}" already exists.`);
    }

    const created = await prisma.coupon.create({
      data: {
        code: body.code,
        title: body.title,
        description: body.description ?? null,
        discountType: body.discountType,
        discountValue: body.discountValue,
        minOrderAmount: body.minOrderAmount ?? 0,
        maxDiscountAmount: body.maxDiscountAmount ?? null,
        audience: body.audience ?? 'ALL',
        customerId: body.customerId ? BigInt(body.customerId) : null,
        partnerId: body.partnerId ? BigInt(body.partnerId) : null,
        categoryId: body.categoryId ? BigInt(body.categoryId) : null,
        productId: body.productId ? BigInt(body.productId) : null,
        usageLimitTotal: body.usageLimitTotal ?? null,
        usageLimitPerCustomer: body.usageLimitPerCustomer ?? 1,
        startsAt: new Date(body.startsAt),
        endsAt: new Date(body.endsAt),
        isActive: body.isActive ?? true,
      },
      select: couponSelect,
    });

    const serialized = serializeCoupon(created, { includeAdminRelations: true });
    await logAudit({
      ...getActorMeta(req),
      action: 'CREATE',
      resource: 'coupons',
      resourceId: serialized.id,
      payloadAfter: serialized,
    });

    return sendSuccess(res, 201, 'Coupon created successfully.', serialized);
  } catch (err) {
    if (err?.code === 'P2002') return sendError(res, 409, 'Coupon code already exists.');
    if (err?.code === 'P2003') return sendError(res, 422, 'Referenced customer, partner, category or product does not exist.');
    console.error('createCoupon error:', err);
    return sendError(res, 500, 'Failed to create coupon.');
  }
}

export async function updateCoupon(req, res) {
  try {
    const prisma = getPrisma();
    const id = BigInt(req.params.id);
    const body = req.body;

    const existing = await prisma.coupon.findFirst({
      where: { id, deletedAt: null },
      select: couponSelect,
    });
    if (!existing) return sendError(res, 404, 'Coupon not found.');

    if (body.code && body.code !== existing.code) {
      const conflict = await prisma.coupon.findFirst({
        where: { code: body.code, deletedAt: null, NOT: { id } },
        select: { id: true },
      });
      if (conflict) return sendError(res, 409, `Coupon code "${body.code}" already exists.`);
    }

    const effectiveType = body.discountType ?? existing.discountType;
    const effectiveValue = body.discountValue ?? Number(existing.discountValue);
    if (effectiveType === 'PERCENT' && effectiveValue > 100) {
      return sendError(res, 422, 'Percentage discount cannot exceed 100%.');
    }
    if (effectiveType !== 'FREE_SHIPPING' && !(effectiveValue > 0)) {
      return sendError(res, 422, 'Discount value must be greater than 0.');
    }

    const effectiveStart = body.startsAt ? new Date(body.startsAt) : new Date(existing.startsAt);
    const effectiveEnd = body.endsAt ? new Date(body.endsAt) : new Date(existing.endsAt);
    if (effectiveEnd <= effectiveStart) {
      return sendError(res, 422, 'endsAt must be after startsAt.');
    }

    const data = {};
    if (body.code !== undefined) data.code = body.code;
    if (body.title !== undefined) data.title = body.title;
    if (body.description !== undefined) data.description = body.description;
    if (body.discountType !== undefined) data.discountType = body.discountType;
    if (body.discountValue !== undefined) data.discountValue = body.discountValue;
    if (body.minOrderAmount !== undefined) data.minOrderAmount = body.minOrderAmount;
    if (body.maxDiscountAmount !== undefined) data.maxDiscountAmount = body.maxDiscountAmount;
    if (body.audience !== undefined) data.audience = body.audience;
    if (body.customerId !== undefined) data.customerId = body.customerId ? BigInt(body.customerId) : null;
    if (body.partnerId !== undefined) data.partnerId = body.partnerId ? BigInt(body.partnerId) : null;
    if (body.categoryId !== undefined) data.categoryId = body.categoryId ? BigInt(body.categoryId) : null;
    if (body.productId !== undefined) data.productId = body.productId ? BigInt(body.productId) : null;
    if (body.usageLimitTotal !== undefined) data.usageLimitTotal = body.usageLimitTotal;
    if (body.usageLimitPerCustomer !== undefined) data.usageLimitPerCustomer = body.usageLimitPerCustomer;
    if (body.startsAt !== undefined) data.startsAt = effectiveStart;
    if (body.endsAt !== undefined) data.endsAt = effectiveEnd;
    if (body.isActive !== undefined) data.isActive = body.isActive;

    const updated = await prisma.coupon.update({
      where: { id },
      data,
      select: couponSelect,
    });

    const before = serializeCoupon(existing, { includeAdminRelations: true });
    const after = serializeCoupon(updated, { includeAdminRelations: true });

    await logAudit({
      ...getActorMeta(req),
      action: 'UPDATE',
      resource: 'coupons',
      resourceId: after.id,
      payloadBefore: before,
      payloadAfter: after,
    });

    return sendSuccess(res, 200, 'Coupon updated successfully.', after);
  } catch (err) {
    if (err?.code === 'P2002') return sendError(res, 409, 'Coupon code already exists.');
    if (err?.code === 'P2003') return sendError(res, 422, 'Referenced customer, partner, category or product does not exist.');
    console.error('updateCoupon error:', err);
    return sendError(res, 500, 'Failed to update coupon.');
  }
}

export async function deleteCoupon(req, res) {
  try {
    const prisma = getPrisma();
    const id = BigInt(req.params.id);
    const existing = await prisma.coupon.findFirst({
      where: { id, deletedAt: null },
      select: couponSelect,
    });
    if (!existing) return sendError(res, 404, 'Coupon not found.');

    await prisma.coupon.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });

    const before = serializeCoupon(existing, { includeAdminRelations: true });
    await logAudit({
      ...getActorMeta(req),
      action: 'DELETE',
      resource: 'coupons',
      resourceId: before.id,
      payloadBefore: before,
    });

    return sendSuccess(res, 200, 'Coupon deleted successfully.', { id: before.id });
  } catch (err) {
    console.error('deleteCoupon error:', err);
    return sendError(res, 500, 'Failed to delete coupon.');
  }
}

export async function getAdminCouponUsages(req, res) {
  try {
    const prisma = getPrisma();
    const id = BigInt(req.params.id);
    const exists = await prisma.coupon.findFirst({
      where: { id, deletedAt: null },
      select: { id: true, code: true },
    });
    if (!exists) return sendError(res, 404, 'Coupon not found.');

    const rows = await prisma.couponRedemption.findMany({
      where: { couponId: id },
      include: {
        customer: { select: { id: true, fullName: true, mobile: true, email: true } },
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: 100,
    });

    return sendSuccess(res, 200, 'Coupon usages fetched successfully.', {
      couponId: Number(exists.id),
      code: exists.code,
      usages: rows.map((r) => ({
        id: Number(r.id),
        customerId: Number(r.customerId),
        customerName: r.customer?.fullName ?? null,
        customerMobile: r.customer?.mobile ?? null,
        orderId: r.orderId ? Number(r.orderId) : null,
        discountAmount: round2(r.discountAmount),
        releasedAt: r.releasedAt ? new Date(r.releasedAt).toISOString() : null,
        createdAt: new Date(r.createdAt).toISOString(),
      })),
    });
  } catch (err) {
    console.error('getAdminCouponUsages error:', err);
    return sendError(res, 500, 'Failed to fetch coupon usages.');
  }
}
