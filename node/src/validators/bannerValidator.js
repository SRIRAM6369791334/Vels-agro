import { z } from 'zod';
import { BANNER_LINK_TYPES, BANNER_PLACEMENTS } from '../utils/bannerDeepLink.js';

const optionalTrimmedString = (max, message) =>
  z.preprocess(
    (value) => {
      if (value === undefined) return undefined;
      if (value === null) return null;
      const trimmed = String(value).trim();
      return trimmed === '' ? null : trimmed;
    },
    z.string().max(max, message).nullable().optional()
  );

const optionalHttpUrl = z.preprocess(
  (value) => {
    if (value === undefined) return undefined;
    if (value === null) return null;
    const trimmed = String(value).trim();
    return trimmed === '' ? null : trimmed;
  },
  z
    .string()
    .max(500, 'Image URL must not exceed 500 characters')
    .refine((val) => /^https?:\/\//i.test(val), 'Image URL must start with http:// or https://')
    .nullable()
    .optional()
);

const bannerFields = {
  title: z
    .string({ required_error: 'Banner title is required' })
    .trim()
    .min(1, 'Banner title is required')
    .max(120, 'Banner title must not exceed 120 characters'),
  subtitle: optionalTrimmedString(200, 'Subtitle must not exceed 200 characters'),
  badgeText: optionalTrimmedString(60, 'Badge text must not exceed 60 characters'),
  placement: z.enum(BANNER_PLACEMENTS).default('HOME'),
  buttonText: optionalTrimmedString(40, 'Button text must not exceed 40 characters'),
  linkType: z.enum(BANNER_LINK_TYPES).default('NONE'),
  linkTargetId: optionalTrimmedString(100, 'Link target ID must not exceed 100 characters'),
  deepLink: optionalTrimmedString(500, 'Deep link must not exceed 500 characters'),
  imageDataUrl: z.string().trim().optional(),
  imageUrl: optionalHttpUrl,
  imageWidth: z.number().int().positive().optional(),
  imageHeight: z.number().int().positive().optional(),
  imageSizeBytes: z.number().int().nonnegative().optional(),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
};

export const bannerIdParamSchema = z
  .object({
    id: z.string().regex(/^\d+$/, 'Banner ID must be a positive integer'),
  })
  .strict();

export const createBannerSchema = z
  .object(bannerFields)
  .strict()
  .refine((data) => Boolean(data.imageDataUrl || data.imageUrl), {
    message: 'Either an uploaded banner image or an image URL is required.',
    path: ['imageDataUrl'],
  });

export const updateBannerSchema = z
  .object({
    title: bannerFields.title.optional(),
    subtitle: bannerFields.subtitle,
    badgeText: bannerFields.badgeText,
    placement: z.enum(BANNER_PLACEMENTS).optional(),
    buttonText: bannerFields.buttonText,
    linkType: z.enum(BANNER_LINK_TYPES).optional(),
    linkTargetId: bannerFields.linkTargetId,
    deepLink: bannerFields.deepLink,
    imageDataUrl: bannerFields.imageDataUrl,
    imageUrl: bannerFields.imageUrl,
    imageWidth: bannerFields.imageWidth,
    imageHeight: bannerFields.imageHeight,
    imageSizeBytes: bannerFields.imageSizeBytes,
    sortOrder: z.number().int().min(0).max(9999).optional(),
    isActive: z.boolean().optional(),
  })
  .strict();
