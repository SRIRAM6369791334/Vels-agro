import { z } from 'zod';
import { optionalHttpsUrl } from './urlHelper.js';

const positiveIdString = z.string().regex(/^[1-9]\d{0,17}$/, 'Id must be a positive integer');

const optionalIdField = z
  .union([
    z.coerce.number().int().positive(),
    z.literal(''),
    z.null(),
  ])
  .optional()
  .transform((v) => {
    if (v === undefined) return undefined;
    if (v === '' || v === null) return null;
    return Number(v);
  });

const optionalTrimmed = (max) =>
  z
    .string()
    .trim()
    .max(max)
    .nullable()
    .optional()
    .transform((v) => {
      if (v === undefined) return undefined;
      if (v === null || v === '') return null;
      return v;
    });

const slugField = z
  .string()
  .trim()
  .toLowerCase()
  .max(220)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must contain lowercase letters, numbers, and hyphens only')
  .nullable()
  .optional()
  .or(z.literal('').transform(() => undefined));

const specificationItemSchema = z.object({
  label: z.string().trim().min(1).max(80),
  value: z.string().trim().min(1).max(240),
});

const specificationsSchema = z
  .union([
    z.array(specificationItemSchema).max(30),
    z
      .record(
        z.string().trim().min(1).max(80),
        z.union([z.string().max(240), z.number().finite(), z.boolean()])
      )
      .refine((obj) => Object.keys(obj).length <= 30, 'Specifications cannot exceed 30 entries'),
    z.null(),
  ])
  .optional();

const productImageInputSchema = z.object({
  imageDataUrl: z.string().trim().min(1).optional().nullable(),
  imageUrl: optionalHttpsUrl(500, 'Image URL'),
  isPrimary: z.boolean().optional(),
  sortOrder: z.coerce.number().int().min(0).max(999).optional(),
});


// Mobile app product fields
const highlightsField = z.array(z.string().trim().min(1).max(150)).max(10).nullable();
const appFields = (optional) => {
  const o = (schema, def) => (optional ? schema.optional() : def === undefined ? schema.optional() : schema.default(def));
  return {
    maxPerOrder: o(z.coerce.number().int().min(1).max(999), 10),
    unit: o(z.string().trim().min(1).max(20), 'Piece'),
    highlights: highlightsField.optional(),
    warranty: optionalTrimmed(80),
    isDealOfDay: o(z.boolean(), false),
    dealEndsAt: z.coerce.date().nullable().optional(),
    codAvailable: o(z.boolean(), true),
  };
};

export const productIdParamSchema = z.object({
  id: positiveIdString,
});

export const productImageParamSchema = z.object({
  id: positiveIdString,
  imageId: positiveIdString,
});

export const createProductSchema = z
  .object({
    brandId: optionalIdField,
    categoryId: z.coerce.number().int().positive('Parent categoryId is required'),
    subcategoryId: optionalIdField,
    sku: z
      .string()
      .trim()
      .min(2, 'SKU must be at least 2 characters')
      .max(60)
      .transform((v) => v.toUpperCase()),
    partNumber: optionalTrimmed(80),
    modelCode: optionalTrimmed(80),
    name: z.string().trim().min(2, 'Product name must be at least 2 characters').max(200),
    slug: slugField,
    description: optionalTrimmed(4000),
    specifications: specificationsSchema,
    compatibleModels: optionalTrimmed(1000),
    hsnCode: optionalTrimmed(16),
    mrp: z.coerce.number().positive('MRP must be greater than 0').max(9999999),
    sellingPrice: z.coerce.number().positive('Selling price must be greater than 0').max(9999999),
    wholesalePrice: z.coerce.number().min(0).max(9999999).nullable().optional(),
    costPrice: z.coerce.number().min(0).max(9999999).nullable().optional(),
    gstRate: z.coerce.number().min(0).max(100).default(18),
    stockQty: z.coerce.number().int().min(0).max(999999).default(0),
    lowStockThreshold: z.coerce.number().int().min(0).max(99999).default(5),
    weightKg: z.coerce.number().positive().max(9999).default(1),
    lengthCm: z.coerce.number().positive().max(9999).default(10),
    widthCm: z.coerce.number().positive().max(9999).default(10),
    heightCm: z.coerce.number().positive().max(9999).default(10),
    isReturnable: z.boolean().default(true),
    returnWindowDays: z.coerce.number().int().min(0).max(90).nullable().optional().default(7),
    sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
    isFeatured: z.boolean().default(false),
    isActive: z.boolean().default(true),
    imageDataUrl: z.string().trim().min(1).optional().nullable(),
    imageUrl: optionalHttpsUrl(500, 'Image URL'),
    images: z.array(productImageInputSchema).max(8).optional(),
    ...appFields(false),
  })
  .superRefine((data, ctx) => {
    if (data.sellingPrice > data.mrp) {
      ctx.addIssue({
        code: 'custom',
        path: ['sellingPrice'],
        message: 'Selling price cannot exceed MRP',
      });
    }
  });

export const updateProductSchema = z
  .object({
    brandId: optionalIdField,
    categoryId: z.coerce.number().int().positive().optional(),
    subcategoryId: optionalIdField,
    sku: z
      .string()
      .trim()
      .min(2)
      .max(60)
      .transform((v) => v.toUpperCase())
      .optional(),
    partNumber: optionalTrimmed(80),
    modelCode: optionalTrimmed(80),
    name: z.string().trim().min(2).max(200).optional(),
    slug: slugField,
    description: optionalTrimmed(4000),
    specifications: specificationsSchema,
    compatibleModels: optionalTrimmed(1000),
    hsnCode: optionalTrimmed(16),
    mrp: z.coerce.number().positive().max(9999999).optional(),
    sellingPrice: z.coerce.number().positive().max(9999999).optional(),
    wholesalePrice: z.coerce.number().min(0).max(9999999).nullable().optional(),
    costPrice: z.coerce.number().min(0).max(9999999).nullable().optional(),
    gstRate: z.coerce.number().min(0).max(100).optional(),
    lowStockThreshold: z.coerce.number().int().min(0).max(99999).optional(),
    weightKg: z.coerce.number().positive().max(9999).optional(),
    lengthCm: z.coerce.number().positive().max(9999).optional(),
    widthCm: z.coerce.number().positive().max(9999).optional(),
    heightCm: z.coerce.number().positive().max(9999).optional(),
    isReturnable: z.boolean().optional(),
    returnWindowDays: z.coerce.number().int().min(0).max(90).nullable().optional(),
    sortOrder: z.coerce.number().int().min(0).max(9999).optional(),
    isFeatured: z.boolean().optional(),
    isActive: z.boolean().optional(),
    imageDataUrl: z.string().trim().min(1).optional().nullable(),
    imageUrl: optionalHttpsUrl(500, 'Image URL'),
    clearImage: z.boolean().optional(),
    ...appFields(true),
  })
  .refine((val) => Object.keys(val).length > 0, { message: 'Provide at least one field to update.' })
  .superRefine((data, ctx) => {
    if (data.mrp !== undefined && data.sellingPrice !== undefined && data.sellingPrice > data.mrp) {
      ctx.addIssue({
        code: 'custom',
        path: ['sellingPrice'],
        message: 'Selling price cannot exceed MRP',
      });
    }
  });

export const stockAdjustSchema = z.object({
  delta: z.coerce
    .number()
    .int('Delta must be an integer')
    .min(-100000)
    .max(100000)
    .refine((v) => v !== 0, 'Delta cannot be 0'),
  reason: z.string().trim().min(3, 'Reason must be at least 3 characters').max(255),
  reference: optionalTrimmed(120),
});

export const addProductImageSchema = z
  .object({
    imageDataUrl: z.string().trim().min(1).optional().nullable(),
    imageUrl: optionalHttpsUrl(500, 'Image URL'),
    isPrimary: z.boolean().optional().default(false),
    sortOrder: z.coerce.number().int().min(0).max(999).optional(),
  })
  .refine((data) => Boolean(data.imageDataUrl || data.imageUrl), {
    message: 'Provide either imageDataUrl (1:1 image) or imageUrl',
  });

export const reorderProductImagesSchema = z.object({
  imageIds: z.array(z.coerce.number().int().positive()).min(1).max(8),
});
