import { z } from 'zod';

// Request schemas for the mobile-app-only APIs (courier, reviews, notifications, stock alerts).

const positiveId = z.string().regex(/^[1-9]\d{0,17}$/, 'Id must be a positive integer').transform((v) => BigInt(v));
const pincode = z.string().trim().regex(/^[1-9]\d{5}$/, 'Pincode must be a valid 6 digit Indian pincode');
const page = z.coerce.number().int().min(1).max(10000).default(1);
const limit = z.coerce.number().int().min(1).max(50).default(20);
const cleanText = (max) =>
  z.string().trim().max(max).transform((v) => v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')); // strip control chars

export const idParamSchema = z.object({ id: positiveId });
export const productIdParamSchema = z.object({ productId: positiveId });
export const pageQuerySchema = z.object({ page, limit });

export const deliveryQuerySchema = z.object({
  pincode,
  quantity: z.coerce.number().int().min(1).max(999).default(1),
});
export const pincodeQuerySchema = z.object({ pincode });

export const suggestQuerySchema = z.object({ q: z.string().trim().min(1).max(60) });

export const addReviewSchema = z
  .strictObject({
    orderItemId: z.coerce.number().int().positive().optional(),
    productId: z.coerce.number().int().positive().optional(),
    rating: z.number().int().min(1, 'Rating must be 1 to 5').max(5, 'Rating must be 1 to 5'),
    title: cleanText(120).optional(),
    comment: cleanText(1000).optional(),
  })
  .refine((v) => v.orderItemId || v.productId, { message: 'orderItemId or productId is required', path: ['orderItemId'] });

export const editReviewSchema = z.strictObject({
  rating: z.number().int().min(1, 'Rating must be 1 to 5').max(5, 'Rating must be 1 to 5'),
  title: cleanText(120).nullable().optional(),
  comment: cleanText(1000).nullable().optional(),
});

export const notificationsQuerySchema = z.object({
  page,
  limit,
  unreadOnly: z.enum(['true', 'false']).default('false').transform((v) => v === 'true'),
});

export const notificationPrefsSchema = z
  .strictObject({
    orderUpdates: z.boolean().optional(),
    offers: z.boolean().optional(),
    stockAlerts: z.boolean().optional(),
    accountAlerts: z.boolean().optional(),
  })
  .refine((v) => Object.keys(v).length > 0, { message: 'Send at least one preference', path: ['request'] });

// Admin
export const adminReviewsQuerySchema = z.object({
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED']).optional(),
  productId: z.string().regex(/^[1-9]\d{0,17}$/).optional(),
  page,
  limit,
});
export const adminModerateReviewSchema = z.strictObject({ status: z.enum(['APPROVED', 'REJECTED']) });
export const adminCreateShipmentSchema = z.strictObject({
  courierId: z.coerce.number().int().positive().optional(),
});
