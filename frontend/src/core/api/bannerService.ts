import { request } from './apiClient';

export type BannerLinkType =
  | 'NONE'
  | 'DISCOUNT'
  | 'COUPON'
  | 'OFFER'
  | 'CATEGORY'
  | 'PRODUCT'
  | 'DEALER'
  | 'CUSTOM';

export type BannerPlacement = 'HOME' | 'PROMO' | 'MOBILE_CAROUSEL' | 'CATEGORY_HEADER';

export interface BannerItem {
  id: number;
  title: string;
  subtitle: string | null;
  badgeText: string | null;
  placement: BannerPlacement;
  imageUrl: string | null;
  hasUploadedImage: boolean;
  imageMime: string | null;
  imageWidth: number;
  imageHeight: number;
  imageSizeBytes: number | null;
  buttonText: string | null;
  linkType: BannerLinkType;
  linkTargetId: string | null;
  deepLink: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface BannerImageValidationResult {
  valid: boolean;
  error?: string;
  dataUrl?: string;
  width?: number;
  height?: number;
  sizeBytes?: number;
  mime?: string;
  resizingNote?: string;
}

export interface CreateBannerInput {
  title: string;
  subtitle?: string | null;
  badgeText?: string | null;
  placement?: BannerPlacement;
  buttonText?: string | null;
  linkType?: BannerLinkType;
  linkTargetId?: string | null;
  deepLink?: string | null;
  imageDataUrl?: string;
  imageUrl?: string | null;
  imageWidth?: number;
  imageHeight?: number;
  imageSizeBytes?: number;
  sortOrder?: number;
  isActive?: boolean;
}

export type UpdateBannerInput = Partial<CreateBannerInput>;

export const BANNER_REQUIRED_WIDTH = 1200;
export const BANNER_REQUIRED_HEIGHT = 400;
export const BANNER_MAX_FILE_BYTES = 5 * 1024 * 1024;
export const BANNER_ALLOWED_MIMES = ['image/jpeg', 'image/png', 'image/webp'];

const LINK_SEGMENT_MAP: Record<Exclude<BannerLinkType, 'NONE' | 'CUSTOM'>, string> = {
  DISCOUNT: 'discounts',
  COUPON: 'coupons',
  OFFER: 'offers',
  CATEGORY: 'categories',
  PRODUCT: 'products',
  DEALER: 'dealers',
};

export function resolveBannerImageUrl(imageUrl: string | null): string {
  if (!imageUrl) return '';
  if (/^(https?:|data:|blob:)/i.test(imageUrl)) {
    return imageUrl;
  }
  const apiBase = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
  if (imageUrl.startsWith('/api/') && /^https?:\/\//i.test(apiBase)) {
    try {
      const origin = new URL(apiBase).origin;
      return `${origin}${imageUrl}`;
    } catch {
      return imageUrl;
    }
  }
  return imageUrl;
}

export function formatBytes(bytes: number | null | undefined): string {
  if (!bytes || bytes <= 0) return 'External URL';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function buildBannerDeepLink(
  linkType: BannerLinkType,
  linkTargetId?: string | null,
  customDeepLink?: string | null
): string | null {
  if (linkType === 'NONE') return null;
  if (linkType === 'CUSTOM') {
    const clean = (customDeepLink || '').trim();
    return clean || null;
  }
  const target = (linkTargetId || '').trim();
  if (!target) return null;
  const segment = LINK_SEGMENT_MAP[linkType];
  return `velsagro://${segment}/${encodeURIComponent(target)}`;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

function loadImageDimensions(src: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => reject(new Error('Could not load image to inspect dimensions.'));
    img.src = src;
  });
}

function cropResizeImageToBanner(
  src: string,
  targetMime: string
): Promise<{ dataUrl: string; sizeBytes: number; mime: string }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = BANNER_REQUIRED_WIDTH;
      canvas.height = BANNER_REQUIRED_HEIGHT;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas context unavailable for image resize.'));
        return;
      }

      const targetRatio = BANNER_REQUIRED_WIDTH / BANNER_REQUIRED_HEIGHT;
      const srcRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
      let sx = 0;
      let sy = 0;
      let sw = img.naturalWidth;
      let sh = img.naturalHeight;

      if (srcRatio > targetRatio) {
        sw = Math.round(img.naturalHeight * targetRatio);
        sx = Math.round((img.naturalWidth - sw) / 2);
      } else if (srcRatio < targetRatio) {
        sh = Math.round(img.naturalWidth / targetRatio);
        sy = Math.round((img.naturalHeight - sh) / 2);
      }

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, BANNER_REQUIRED_WIDTH, BANNER_REQUIRED_HEIGHT);
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, BANNER_REQUIRED_WIDTH, BANNER_REQUIRED_HEIGHT);

      const outMime = targetMime === 'image/png' ? 'image/png' : 'image/jpeg';
      const dataUrl = canvas.toDataURL(outMime, 0.9);
      const base64Len = dataUrl.split(',')[1]?.length || 0;
      const sizeBytes = Math.round((base64Len * 3) / 4);
      resolve({ dataUrl, sizeBytes, mime: outMime });
    };
    img.onerror = () => reject(new Error('Failed to decode image for banner resize.'));
    img.src = src;
  });
}

export async function validateBannerImageFile(
  file: File,
  options: { autoFit?: boolean } = {}
): Promise<BannerImageValidationResult> {
  const mime = file.type.toLowerCase() === 'image/jpg' ? 'image/jpeg' : file.type.toLowerCase();
  if (!BANNER_ALLOWED_MIMES.includes(mime)) {
    return {
      valid: false,
      error: `Unsupported file type "${file.type || 'unknown'}". Allowed: JPG, PNG, WebP.`,
    };
  }

  if (file.size > BANNER_MAX_FILE_BYTES) {
    return {
      valid: false,
      sizeBytes: file.size,
      error: `File size is ${formatBytes(file.size)}. Maximum allowed size is 5 MB.`,
    };
  }

  try {
    const dataUrl = await readFileAsDataUrl(file);
    const { width, height } = await loadImageDimensions(dataUrl);
    if (width !== BANNER_REQUIRED_WIDTH || height !== BANNER_REQUIRED_HEIGHT) {
      if (options.autoFit) {
        const fitted = await cropResizeImageToBanner(dataUrl, mime);
        if (fitted.sizeBytes > BANNER_MAX_FILE_BYTES) {
          return {
            valid: false,
            error: `Resized image exceeded 5 MB (${formatBytes(fitted.sizeBytes)}). Please choose a smaller image.`,
          };
        }
        return {
          valid: true,
          dataUrl: fitted.dataUrl,
          width: BANNER_REQUIRED_WIDTH,
          height: BANNER_REQUIRED_HEIGHT,
          sizeBytes: fitted.sizeBytes,
          mime: fitted.mime,
          resizingNote: `Auto-fitted from ${width}×${height} to ${BANNER_REQUIRED_WIDTH}×${BANNER_REQUIRED_HEIGHT} px`,
        };
      }
      return {
        valid: false,
        width,
        height,
        sizeBytes: file.size,
        mime,
        error: `Invalid dimensions: ${width}×${height} px. Exact size required: ${BANNER_REQUIRED_WIDTH}×${BANNER_REQUIRED_HEIGHT} px.`,
      };
    }

    return {
      valid: true,
      dataUrl,
      width,
      height,
      sizeBytes: file.size,
      mime,
    };
  } catch (err: any) {
    return {
      valid: false,
      error: err?.message || 'Unable to inspect image dimensions.',
    };
  }
}

export async function validateBannerImageUrl(url: string): Promise<BannerImageValidationResult> {
  const cleanUrl = url.trim();
  if (!/^https?:\/\//i.test(cleanUrl)) {
    return {
      valid: false,
      error: 'Image URL must start with http:// or https://.',
    };
  }

  try {
    const { width, height } = await loadImageDimensions(cleanUrl);
    if (width !== BANNER_REQUIRED_WIDTH || height !== BANNER_REQUIRED_HEIGHT) {
      return {
        valid: false,
        width,
        height,
        error: `Image dimensions are ${width}×${height} px. Exact size required: ${BANNER_REQUIRED_WIDTH}×${BANNER_REQUIRED_HEIGHT} px.`,
      };
    }

    return {
      valid: true,
      width,
      height,
    };
  } catch {
    return {
      valid: false,
      error: 'Unable to load image URL to verify 1200×400 px dimensions. Try uploading the file directly.',
    };
  }
}

export async function listBanners(params?: {
  placement?: BannerPlacement | 'ALL';
  isActive?: 'all' | 'active' | 'inactive';
  search?: string;
}): Promise<BannerItem[]> {
  const query = new URLSearchParams();
  if (params?.placement && params.placement !== 'ALL') {
    query.set('placement', params.placement);
  }
  if (params?.isActive === 'active') query.set('isActive', 'true');
  if (params?.isActive === 'inactive') query.set('isActive', 'false');
  if (params?.search?.trim()) query.set('search', params.search.trim());

  const qs = query.toString();
  const res = await request<BannerItem[]>(`/admin/banners${qs ? `?${qs}` : ''}`);
  return res.data || [];
}

export async function createBanner(payload: CreateBannerInput): Promise<BannerItem> {
  const res = await request<BannerItem>('/admin/banners', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateBanner(id: number, payload: UpdateBannerInput): Promise<BannerItem> {
  const res = await request<BannerItem>(`/admin/banners/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function toggleBannerActive(id: number, isActive: boolean): Promise<BannerItem> {
  return updateBanner(id, { isActive });
}

export async function deleteBanner(id: number): Promise<void> {
  await request(`/admin/banners/${id}`, {
    method: 'DELETE',
  });
}
