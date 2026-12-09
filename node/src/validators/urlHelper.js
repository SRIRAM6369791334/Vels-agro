import { z } from 'zod';

/**
 * Accepts null/empty (normalized to null) or a valid https:// URL up to maxLen.
 * Rejects javascript:, data:, file:, ftp:, protocol-relative //, and malformed URLs.
 */
export function isValidHttpsUrl(raw) {
  try {
    const u = new URL(String(raw));
    return u.protocol === 'https:';
  } catch {
    return false;
  }
}

export const optionalHttpsUrl = (maxLen = 500, fieldLabel = 'URL') =>
  z.preprocess(
    (v) => {
      if (v === undefined) return undefined;
      if (v === null) return null;
      const trimmed = String(v).trim();
      return trimmed === '' ? null : trimmed;
    },
    z
      .string()
      .max(maxLen, `${fieldLabel} must not exceed ${maxLen} characters`)
      .refine((val) => isValidHttpsUrl(val), `${fieldLabel} must be a valid https:// URL`)
      .nullable()
      .optional()
  );
