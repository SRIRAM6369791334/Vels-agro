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

export const BRAND_TIERS = ['OEM', 'PARTNER', 'COMPATIBLE'];

export const brandIdParamSchema = z.object({
  id: z.string().regex(/^[1-9]\d{0,17}$/, 'Brand id must be a positive integer'),
});

export const createBrandSchema = z.object({
  name: z.string().trim().min(2, 'Brand name must be at least 2 characters').max(120),
  slug: slugField,
  code: optionalTrimmed(40),
  origin: optionalTrimmed(120),
  tier: z
    .string()
    .trim()
    .toUpperCase()
    .pipe(z.enum(['OEM', 'PARTNER', 'COMPATIBLE']))
    .default('OEM'),
  description: optionalTrimmed(500),
  imageDataUrl: z.string().trim().min(1).optional().nullable(),
  imageUrl: optionalHttpsUrl(500, 'Image URL'),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});

export const updateBrandSchema = z
  .object({
    name: z.string().trim().min(2).max(120).optional(),
    slug: slugField,
    code: optionalTrimmed(40),
    origin: optionalTrimmed(120),
    tier: z
      .string()
      .trim()
      .toUpperCase()
      .pipe(z.enum(['OEM', 'PARTNER', 'COMPATIBLE']))
      .optional(),
    description: optionalTrimmed(500),
    imageDataUrl: z.string().trim().min(1).optional().nullable(),
    imageUrl: optionalHttpsUrl(500, 'Image URL'),
    clearImage: z.boolean().optional(),
    sortOrder: z.coerce.number().int().min(0).max(9999).optional(),
    isActive: z.boolean().optional(),
  })
  .refine((val) => Object.keys(val).length > 0, { message: 'Provide at least one field to update.' });
