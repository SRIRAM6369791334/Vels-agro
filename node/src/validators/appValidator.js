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

// Return / Replace (app Order Details > "Return or replace")
export const createReturnSchema = z.strictObject({
  action: z.enum(['RETURN', 'REPLACE']),
  reason: cleanText(120).pipe(z.string().min(3, 'Choose a reason')),
  comments: cleanText(500).optional(),
  items: z
    .array(
      z.strictObject({
        orderItemId: z.coerce.number().int().positive(),
        quantity: z.coerce.number().int().min(1).max(999),
      }),
    )
    .max(50)
    .refine((list) => new Set(list.map((i) => i.orderItemId)).size === list.length, 'Each item can appear only once')
    .optional(),
});

export const adminReturnsQuerySchema = z.object({
  page,
  limit,
  status: z.enum(['REQUESTED', 'APPROVED', 'REJECTED', 'PICKED_UP', 'RECEIVED', 'REFUNDED', 'REPLACED', 'CANCELLED']).optional(),
});

export const adminUpdateReturnSchema = z
  .strictObject({
    status: z.enum(['APPROVED', 'REJECTED', 'PICKED_UP', 'RECEIVED', 'REFUNDED', 'REPLACED']),
    note: cleanText(255).optional(),
    refundReference: z.string().trim().min(3).max(64).optional(),
    refundAmount: z.coerce.number().positive().max(9999999).optional(),
  })
  .refine((v) => v.status !== 'REFUNDED' || Boolean(v.refundReference), {
    path: ['refundReference'],
    message: 'Refund reference (Razorpay refund id / UTR) is required',
  })
  .refine((v) => v.status !== 'REJECTED' || Boolean(v.note), { path: ['note'], message: 'Give a reason for rejecting' });

// Admin: Machine Finder details
const machineFields = {
  make: z.string().trim().min(1).max(60),
  model: z.string().trim().min(1).max(80),
  type: z.string().trim().max(40).nullable().optional(),
  years: z.string().trim().max(30).nullable().optional(),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional(),
  isActive: z.boolean().optional(),
};
export const adminCreateMachineSchema = z.strictObject(machineFields);
export const adminUpdateMachineSchema = z
  .strictObject({ ...machineFields, make: machineFields.make.optional(), model: machineFields.model.optional() })
  .refine((v) => Object.keys(v).length > 0, 'Send at least one field');
