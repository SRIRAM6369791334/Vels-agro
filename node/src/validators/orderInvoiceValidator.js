import { z } from 'zod';
import { optionalHttpsUrl } from './urlHelper.js';

const positiveId = z.coerce
  .number()
  .int('ID must be an integer')
  .positive('ID must be a positive integer');

const optionalCouponCode = z
  .string()
  .trim()
  .max(40)
  .nullable()
  .optional()
  .transform((v) => {
    const cleaned = (v ?? '').trim().toUpperCase();
    return cleaned === '' ? undefined : cleaned;
  });

export const orderIdParamSchema = z.object({
  id: z.string().regex(/^[1-9]\d{0,17}$/, 'Invalid order ID').transform((v) => BigInt(v)),
});

export const invoiceIdParamSchema = z.object({
  id: z.string().regex(/^[1-9]\d{0,17}$/, 'Invalid invoice ID').transform((v) => BigInt(v)),
});

export const checkoutQuoteSchema = z.strictObject({
  addressId: positiveId,
  couponCode: optionalCouponCode,
  paymentMethod: z.enum(['ONLINE', 'COD']).default('ONLINE'),
});

export const placeOrderSchema = z.strictObject({
  addressId: positiveId,
  couponCode: optionalCouponCode,
  paymentMethod: z.enum(['ONLINE', 'COD']).default('ONLINE'),
  quoteHash: z.string().trim().min(8).max(128).optional(),
  notes: z.string().trim().max(255).nullable().optional(),
  // Mobile app: separate billing address + GST invoice
  billingAddressId: positiveId.optional(),
  gstin: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/, 'Invalid GSTIN')
    .nullable()
    .optional(),
});

export const verifyPaymentSchema = z
  .object({
    gatewayOrderId: z.string().trim().min(4).max(64).optional(),
    gatewayPaymentId: z.string().trim().min(4).max(64).optional(),
    signature: z.string().trim().min(4).max(200).optional(),
    razorpay_order_id: z.string().trim().min(4).max(64).optional(),
    razorpay_payment_id: z.string().trim().min(4).max(64).optional(),
    razorpay_signature: z.string().trim().min(4).max(200).optional(),
    gatewayMethod: z.string().trim().max(30).optional(),
  })
  .transform((raw) => ({
    gatewayOrderId: raw.gatewayOrderId || raw.razorpay_order_id || '',
    gatewayPaymentId: raw.gatewayPaymentId || raw.razorpay_payment_id || '',
    signature: raw.signature || raw.razorpay_signature || '',
    gatewayMethod: raw.gatewayMethod || 'upi',
  }))
  .refine((data) => data.gatewayOrderId.length >= 4 && data.gatewayPaymentId.length >= 4 && data.signature.length >= 4, {
    message: 'gatewayOrderId, gatewayPaymentId, and signature (or razorpay_* equivalents) are required',
  });

export const cancelOrderSchema = z.strictObject({
  reason: z.string().trim().min(3, 'Cancellation reason is required').max(255),
});

export const trackOrderQuerySchema = z.object({
  orderNumber: z.string().trim().min(4).max(32).transform((v) => v.toUpperCase()),
  contact: z.string().trim().min(4).max(191),
});

export const customerOrdersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  status: z.enum(['PAYMENT_PENDING', 'PLACED', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED']).optional(),
  // App Orders tabs + search box
  filter: z.enum(['all', 'active', 'delivered', 'closed']).default('all'),
  q: z.string().trim().max(60).optional(),
});

export const adminOrderTransitionSchema = z.strictObject({
  status: z.enum(['CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED']),
  note: z.string().trim().max(255).optional(),
  courierName: z.string().trim().max(100).optional(),
  trackingNumber: z.string().trim().max(100).optional(),
  trackingUrl: optionalHttpsUrl(500, 'Tracking URL'),
});

export const adminOrderPaymentUpdateSchema = z.strictObject({
  status: z.enum(['PAID', 'COD_COLLECTED', 'FAILED', 'REFUNDED']),
  gatewayMethod: z.string().trim().max(30).optional(),
  note: z.string().trim().max(255).optional(),
});
