import { parseImageDimensions } from './bannerImage.js';

export const CATEGORY_MIN_DIMENSION = 200;
export const CATEGORY_MAX_DIMENSION = 2048;
export const CATEGORY_RECOMMENDED_SIZE = 512;
export const MAX_CATEGORY_IMAGE_BYTES = 2 * 1024 * 1024;
export const ALLOWED_CATEGORY_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export function validateCategoryDataUrl(dataUrl) {
  if (typeof dataUrl !== 'string' || !dataUrl.trim()) {
    return { ok: false, error: 'Category image is required.' };
  }

  const match = dataUrl.trim().match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=\s]+)$/);
  if (!match) {
    return { ok: false, error: 'Invalid category image format. Upload a JPEG, PNG, or WEBP image.' };
  }

  const mime = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
  if (!ALLOWED_CATEGORY_MIMES.has(mime)) {
    return { ok: false, error: 'Only JPEG, PNG, and WEBP images are allowed for categories.' };
  }

  const cleanBase64 = match[2].replace(/\s+/g, '');
  const buffer = Buffer.from(cleanBase64, 'base64');
  if (buffer.length === 0) {
    return { ok: false, error: 'Uploaded image file is empty.' };
  }
  if (buffer.length > MAX_CATEGORY_IMAGE_BYTES) {
    return { ok: false, error: 'Category image size must be 2 MB or less.' };
  }

  const dims = parseImageDimensions(buffer, mime);
  if (!dims || !dims.width || !dims.height) {
    return { ok: false, error: 'Unable to read image dimensions. Please upload a valid JPEG, PNG, or WEBP image.' };
  }

  if (dims.width !== dims.height) {
    return {
      ok: false,
      error: `Category image must be 1:1 square (got ${dims.width}×${dims.height} px).`,
    };
  }

  if (dims.width < CATEGORY_MIN_DIMENSION || dims.width > CATEGORY_MAX_DIMENSION) {
    return {
      ok: false,
      error: `Category image dimensions must be between ${CATEGORY_MIN_DIMENSION}×${CATEGORY_MIN_DIMENSION} px and ${CATEGORY_MAX_DIMENSION}×${CATEGORY_MAX_DIMENSION} px (got ${dims.width}×${dims.height} px).`,
    };
  }

  return {
    ok: true,
    buffer,
    mime,
    width: dims.width,
    height: dims.height,
    sizeBytes: buffer.length,
  };
}
