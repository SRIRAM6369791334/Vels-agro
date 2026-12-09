export const BANNER_LINK_TYPES = [
  'NONE',
  'DISCOUNT',
  'COUPON',
  'OFFER',
  'CATEGORY',
  'PRODUCT',
  'DEALER',
  'CUSTOM',
];

export const BANNER_PLACEMENTS = ['HOME', 'PROMO', 'MOBILE_CAROUSEL', 'CATEGORY_HEADER'];

const LINK_SEGMENT_MAP = {
  DISCOUNT: 'discounts',
  COUPON: 'coupons',
  OFFER: 'offers',
  CATEGORY: 'categories',
  PRODUCT: 'products',
  DEALER: 'dealers',
};

const SAFE_DEEP_LINK_RE = /^(velsagro:\/\/[a-z0-9/_-]+|https:\/\/[^\s]+|\/(?!\/)[^\s]*)$/i;

export function resolveBannerDeepLink({ linkType, linkTargetId, deepLink } = {}) {
  const normalizedType = String(linkType || 'NONE').trim().toUpperCase();
  if (!BANNER_LINK_TYPES.includes(normalizedType)) {
    return { ok: false, error: `Unsupported linkType "${linkType}".` };
  }

  if (normalizedType === 'NONE') {
    return {
      ok: true,
      linkType: 'NONE',
      linkTargetId: null,
      deepLink: null,
    };
  }

  const trimmedTarget = linkTargetId !== undefined && linkTargetId !== null ? String(linkTargetId).trim() : '';
  const trimmedCustom = deepLink !== undefined && deepLink !== null ? String(deepLink).trim() : '';

  if (normalizedType === 'CUSTOM') {
    if (!trimmedCustom) {
      return { ok: false, error: 'Deep link URL is required when linkType is CUSTOM.' };
    }
    if (!SAFE_DEEP_LINK_RE.test(trimmedCustom) || trimmedCustom.length > 500) {
      return {
        ok: false,
        error: 'Custom deep link must start with velsagro://, https://, or a single leading /.',
      };
    }
    return {
      ok: true,
      linkType: 'CUSTOM',
      linkTargetId: trimmedTarget ? trimmedTarget.slice(0, 100) : null,
      deepLink: trimmedCustom,
    };
  }

  if (!trimmedTarget) {
    return {
      ok: false,
      error: `Target ID or code is required for ${normalizedType} deep links.`,
    };
  }

  if (trimmedTarget.length > 100) {
    return {
      ok: false,
      error: 'Target ID/code must be 100 characters or fewer.',
    };
  }

  const segment = LINK_SEGMENT_MAP[normalizedType];
  const canonicalDeepLink = `velsagro://${segment}/${encodeURIComponent(trimmedTarget)}`;

  let resolvedDeepLink = canonicalDeepLink;
  if (trimmedCustom) {
    if (!/^(velsagro:\/\/[a-z0-9/_-]+|\/(?!\/)[^\s]*)$/i.test(trimmedCustom) || trimmedCustom.length > 500) {
      return {
        ok: false,
        error: 'Deep link override must start with velsagro:// or a single leading /.',
      };
    }
    resolvedDeepLink = trimmedCustom;
  }

  return {
    ok: true,
    linkType: normalizedType,
    linkTargetId: trimmedTarget,
    deepLink: resolvedDeepLink,
  };
}
