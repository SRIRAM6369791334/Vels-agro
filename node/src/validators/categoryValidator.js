import { z } from 'zod';
import { optionalHttpsUrl } from './urlHelper.js';

const optionalTrimmed = (max) =>
  z
    .string()
    .trim()
    .max(max)
    .nullable()
    .optional()
    .transform((v) => {
      if (v === undefined) return undefined;
      if (v === null) return null;
      return v === '' ? null : v;
    });

const slugField = z
  .string()
  .trim()
  .toLowerCase()
  .max(140)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must contain lowercase letters, numbers, and hyphens only')
  .nullable()
  .optional()
  .or(z.literal('').transform(() => undefined));

const hexColorField = z
  .string()
  .trim()
  .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, 'Accent color must be a valid hex color like #009140')
  .nullable()
  .optional()
  .or(z.literal('').transform(() => undefined));

const positiveId = z.union([
  z.number().int().positive(),
  z.string().regex(/^[1-9]\d{0,17}$/, 'Must be a positive integer').transform((v) => Number(v)),
]);

export const categoryIdParamSchema = z.object({
  id: z.string().regex(/^[1-9]\d{0,17}$/, 'Category id must be a positive integer'),
});

export const subcategoryIdParamSchema = z.object({
  id: z.string().regex(/^[1-9]\d{0,17}$/, 'Subcategory id must be a positive integer'),
});

export const createCategorySchema = z.object({
  brandId: positiveId.nullable().optional(),
  name: z.string().trim().min(2, 'Category name must be at least 2 characters').max(120),
  slug: slugField,
  code: optionalTrimmed(40),
  description: optionalTrimmed(500),
  icon: optionalTrimmed(40),
  accentColor: hexColorField,
  imageDataUrl: z.string().trim().min(1).optional().nullable(),
  imageUrl: optionalHttpsUrl(500, 'Image URL'),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export const updateCategorySchema = z
  .object({
    brandId: positiveId.nullable().optional(),
    name: z.string().trim().min(2).max(120).optional(),
    slug: slugField,
    code: optionalTrimmed(40),
    description: optionalTrimmed(500),
    icon: optionalTrimmed(40),
    accentColor: hexColorField,
    imageDataUrl: z.string().trim().min(1).optional().nullable(),
    imageUrl: optionalHttpsUrl(500, 'Image URL'),
    clearImage: z.boolean().optional(),
    sortOrder: z.coerce.number().int().min(0).max(9999).optional(),
    isFeatured: z.boolean().optional(),
    isActive: z.boolean().optional(),
  })
  .refine((val) => Object.keys(val).length > 0, { message: 'Provide at least one field to update.' });

export const createSubcategorySchema = z.object({
  categoryId: positiveId,
  name: z.string().trim().min(2, 'Subcategory name must be at least 2 characters').max(120),
  slug: slugField,
  code: optionalTrimmed(40),
  description: optionalTrimmed(500),
  implementType: optionalTrimmed(120),
  minHPRange: optionalTrimmed(60),
  imageDataUrl: z.string().trim().min(1).optional().nullable(),
  imageUrl: optionalHttpsUrl(500, 'Image URL'),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});

export const updateSubcategorySchema = z
  .object({
    categoryId: positiveId.optional(),
    name: z.string().trim().min(2).max(120).optional(),
    slug: slugField,
    code: optionalTrimmed(40),
    description: optionalTrimmed(500),
    implementType: optionalTrimmed(120),
    minHPRange: optionalTrimmed(60),
    imageDataUrl: z.string().trim().min(1).optional().nullable(),
    imageUrl: optionalHttpsUrl(500, 'Image URL'),
    clearImage: z.boolean().optional(),
    sortOrder: z.coerce.number().int().min(0).max(9999).optional(),
    isActive: z.boolean().optional(),
  })
  .refine((val) => Object.keys(val).length > 0, { message: 'Provide at least one field to update.' });
