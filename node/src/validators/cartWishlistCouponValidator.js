import { z } from 'zod';

const positiveId = z.coerce
  .number()
  .int('ID must be an integer')
  .positive('ID must be a positive integer');

const optionalNullablePositiveId = z.union([positiveId, z.null()]).optional();

export const cartItemIdParamSchema = z.object({
  id: z.string().regex(/^[1-9]\d{0,17}$/, 'Invalid cart item ID').transform((v) => BigInt(v)),
});

export const wishlistProductIdParamSchema = z.object({
  productId: z.string().regex(/^[1-9]\d{0,17}$/, 'Invalid product ID').transform((v) => BigInt(v)),
});

export const couponIdParamSchema = z.object({
  id: z.string().regex(/^[1-9]\d{0,17}$/, 'Invalid coupon ID').transform((v) => BigInt(v)),
});

export const addCartItemSchema = z.strictObject({
  productId: positiveId,
  quantity: z.coerce.number().int().min(1).max(99).default(1),
});

export const updateCartItemSchema = z.strictObject({
  quantity: z.coerce.number().int().min(0).max(99),
});

export const addWishlistItemSchema = z.strictObject({
  productId: positiveId,
});

export const validateCouponSchema = z.strictObject({
  code: z.string().trim().min(2, 'Coupon code is required').max(40).transform((v) => v.toUpperCase()),
  subtotal: z.coerce.number().finite().min(0).optional(),
});

export const createCouponSchema = z
  .strictObject({
    code: z
      .string()
      .trim()
      .min(3, 'Coupon code must be at least 3 characters')
      .max(40)
      .regex(/^[A-Za-z0-9_-]+$/, 'Coupon code may contain only letters, numbers, hyphens and underscores')
      .transform((v) => v.toUpperCase()),
    title: z.string().trim().min(2).max(150),
    description: z.string().trim().max(255).nullable().optional(),
    discountType: z.enum(['FLAT', 'PERCENT', 'FREE_SHIPPING']),
    // FREE_SHIPPING coupons need no value (send 0); FLAT / PERCENT need a value above 0
    discountValue: z.coerce.number().min(0).default(0),
    minOrderAmount: z.coerce.number().min(0).default(0),
    maxDiscountAmount: z.union([z.coerce.number().positive(), z.null()]).optional(),
    audience: z.enum(['ALL', 'CUSTOMER', 'PARTNER_REFERRALS']).default('ALL'),
    customerId: optionalNullablePositiveId,
    partnerId: optionalNullablePositiveId,
    categoryId: optionalNullablePositiveId,
    productId: optionalNullablePositiveId,
    usageLimitTotal: z.union([z.coerce.number().int().positive(), z.null()]).optional(),
    usageLimitPerCustomer: z.coerce.number().int().min(1).max(1000).default(1),
    startsAt: z.string().datetime({ offset: true }).or(z.string().min(8)),
    endsAt: z.string().datetime({ offset: true }).or(z.string().min(8)),
    isActive: z.boolean().default(true),
  })
  .superRefine((data, ctx) => {
    if (data.discountType !== 'FREE_SHIPPING' && !(data.discountValue > 0)) {
      ctx.addIssue({ code: 'custom', path: ['discountValue'], message: 'Discount value must be greater than 0' });
    }
    if (data.discountType === 'PERCENT' && data.discountValue > 100) {
      ctx.addIssue({
        code: 'custom',
        path: ['discountValue'],
        message: 'Percentage discount cannot exceed 100%',
      });
    }
    const start = new Date(data.startsAt);
    const end = new Date(data.endsAt);
    if (Number.isNaN(start.getTime())) {
      ctx.addIssue({ code: 'custom', path: ['startsAt'], message: 'Invalid startsAt date' });
    }
    if (Number.isNaN(end.getTime())) {
      ctx.addIssue({ code: 'custom', path: ['endsAt'], message: 'Invalid endsAt date' });
    }
    if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && end <= start) {
      ctx.addIssue({ code: 'custom', path: ['endsAt'], message: 'endsAt must be after startsAt' });
    }
  });

export const updateCouponSchema = z
  .strictObject({
    code: z
      .string()
      .trim()
      .min(3)
      .max(40)
      .regex(/^[A-Za-z0-9_-]+$/, 'Coupon code may contain only letters, numbers, hyphens and underscores')
      .transform((v) => v.toUpperCase())
      .optional(),
    title: z.string().trim().min(2).max(150).optional(),
    description: z.string().trim().max(255).nullable().optional(),
    discountType: z.enum(['FLAT', 'PERCENT', 'FREE_SHIPPING']).optional(),
    discountValue: z.coerce.number().min(0).max(9999999).optional(),
    minOrderAmount: z.coerce.number().min(0).max(9999999).optional(),
    maxDiscountAmount: z.union([z.coerce.number().positive().max(9999999), z.null()]).optional(),
    audience: z.enum(['ALL', 'CUSTOMER', 'PARTNER_REFERRALS']).optional(),
    customerId: optionalNullablePositiveId,
    partnerId: optionalNullablePositiveId,
    categoryId: optionalNullablePositiveId,
    productId: optionalNullablePositiveId,
    usageLimitTotal: z.union([z.coerce.number().int().positive(), z.null()]).optional(),
    usageLimitPerCustomer: z.coerce.number().int().min(1).max(1000).optional(),
    startsAt: z
      .string()
      .min(8)
      .refine((v) => !Number.isNaN(new Date(v).getTime()), 'Invalid startsAt date')
      .optional(),
    endsAt: z
      .string()
      .min(8)
      .refine((v) => !Number.isNaN(new Date(v).getTime()), 'Invalid endsAt date')
      .optional(),
    isActive: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, 'Send at least one field to update');
