import { request } from './apiClient';

export const CATEGORY_MIN_DIMENSION = 200;
export const CATEGORY_MAX_DIMENSION = 2048;
export const CATEGORY_MAX_FILE_BYTES = 2 * 1024 * 1024;
export const CATEGORY_ALLOWED_MIMES = ['image/jpeg', 'image/png', 'image/webp'];

export interface CategoryImageValidationResult {
  valid: boolean;
  error?: string;
  dataUrl?: string;
  width?: number;
  height?: number;
  sizeBytes?: number;
  mime?: string;
}

export type BrandTier = 'OEM' | 'PARTNER' | 'COMPATIBLE';

export interface ApiBrandItem {
  id: number;
  name: string;
  slug: string;
  code: string | null;
  origin: string | null;
  tier: BrandTier;
  description: string | null;
  imageUrl: string | null;
  hasUploadedImage: boolean;
  imageMime: string | null;
  imageWidth: number | null;
  imageHeight: number | null;
  imageSizeBytes: number | null;
  sortOrder: number;
  isActive: boolean;
  categoryCount: number;
  productCount: number;
  categories?: ApiCategoryItem[];
  createdAt: string | null;
  updatedAt: string | null;
}

export interface CreateBrandInput {
  name: string;
  slug?: string | null;
  code?: string | null;
  origin?: string | null;
  tier?: BrandTier;
  description?: string | null;
  imageDataUrl?: string | null;
  imageUrl?: string | null;
  sortOrder?: number;
  isActive?: boolean;
}

export type UpdateBrandInput = Partial<CreateBrandInput> & { clearImage?: boolean };

export interface ApiSubcategoryItem {
  id: number;
  categoryId: number;
  parentName: string | null;
  name: string;
  slug: string;
  code: string | null;
  description: string | null;
  implementType: string | null;
  minHPRange: string | null;
  imageUrl: string | null;
  hasUploadedImage: boolean;
  imageMime: string | null;
  imageWidth: number | null;
  imageHeight: number | null;
  imageSizeBytes: number | null;
  sortOrder: number;
  isActive: boolean;
  productCount: number;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface ApiCategoryItem {
  id: number;
  brandId: number | null;
  brandName: string | null;
  name: string;
  slug: string;
  code: string | null;
  description: string | null;
  icon: string | null;
  accentColor: string | null;
  imageUrl: string | null;
  hasUploadedImage: boolean;
  imageMime: string | null;
  imageWidth: number | null;
  imageHeight: number | null;
  imageSizeBytes: number | null;
  sortOrder: number;
  isFeatured: boolean;
  isActive: boolean;
  subCategoryCount: number;
  productCount: number;
  subcategories?: ApiSubcategoryItem[];
  createdAt: string | null;
  updatedAt: string | null;
}

export interface CreateCategoryInput {
  brandId?: number | null;
  name: string;
  slug?: string | null;
  code?: string | null;
  description?: string | null;
  icon?: string | null;
  accentColor?: string | null;
  imageDataUrl?: string | null;
  imageUrl?: string | null;
  sortOrder?: number;
  isFeatured?: boolean;
  isActive?: boolean;
}

export type UpdateCategoryInput = Partial<CreateCategoryInput> & { clearImage?: boolean };

export interface CreateSubcategoryInput {
  categoryId: number;
  name: string;
  slug?: string | null;
  code?: string | null;
  description?: string | null;
  implementType?: string | null;
  minHPRange?: string | null;
  imageDataUrl?: string | null;
  imageUrl?: string | null;
  sortOrder?: number;
  isActive?: boolean;
}

export type UpdateSubcategoryInput = Partial<CreateSubcategoryInput> & { clearImage?: boolean };

export function resolveCategoryImageUrl(imageUrl: string | null | undefined): string {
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

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read selected image file.'));
    reader.readAsDataURL(file);
  });
}

function loadImageDimensions(src: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => reject(new Error('Could not decode image dimensions.'));
    img.src = src;
  });
}

export async function validateCategoryImageFile(file: File): Promise<CategoryImageValidationResult> {
  const mime = file.type === 'image/jpg' ? 'image/jpeg' : file.type;
  if (!CATEGORY_ALLOWED_MIMES.includes(mime)) {
    return { valid: false, error: 'Only JPG, PNG, or WEBP images are allowed.' };
  }
  if (file.size <= 0) {
    return { valid: false, error: 'Selected image file is empty.' };
  }
  if (file.size > CATEGORY_MAX_FILE_BYTES) {
    return { valid: false, error: 'Category image must be 2 MB or less.' };
  }

  try {
    const dataUrl = await readFileAsDataUrl(file);
    const { width, height } = await loadImageDimensions(dataUrl);
    if (width !== height) {
      return {
        valid: false,
        width,
        height,
        error: `Image must be 1:1 square (selected: ${width}×${height} px).`,
      };
    }
    if (width < CATEGORY_MIN_DIMENSION || width > CATEGORY_MAX_DIMENSION) {
      return {
        valid: false,
        width,
        height,
        error: `Square image size must be between ${CATEGORY_MIN_DIMENSION}×${CATEGORY_MIN_DIMENSION} px and ${CATEGORY_MAX_DIMENSION}×${CATEGORY_MAX_DIMENSION} px (selected: ${width}×${height} px).`,
      };
    }
    return { valid: true, dataUrl, width, height, sizeBytes: file.size, mime };
  } catch (err: any) {
    return { valid: false, error: err?.message || 'Unable to inspect image dimensions.' };
  }
}

export async function listAdminBrands(): Promise<ApiBrandItem[]> {
  const res = await request<ApiBrandItem[]>('/admin/brands', { method: 'GET' });
  return Array.isArray(res.data) ? res.data : [];
}

export async function createAdminBrand(payload: CreateBrandInput): Promise<ApiBrandItem> {
  const res = await request<ApiBrandItem>('/admin/brands', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateAdminBrand(id: number, payload: UpdateBrandInput): Promise<ApiBrandItem> {
  const res = await request<ApiBrandItem>(`/admin/brands/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function deleteAdminBrand(id: number): Promise<void> {
  await request(`/admin/brands/${id}`, { method: 'DELETE' });
}

export async function listAdminCategories(brandId?: number): Promise<ApiCategoryItem[]> {
  const qs = brandId ? `?brandId=${brandId}` : '';
  const res = await request<ApiCategoryItem[]>(`/admin/categories${qs}`, { method: 'GET' });
  return Array.isArray(res.data) ? res.data : [];
}

export async function createAdminCategory(payload: CreateCategoryInput): Promise<ApiCategoryItem> {
  const res = await request<ApiCategoryItem>('/admin/categories', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateAdminCategory(id: number, payload: UpdateCategoryInput): Promise<ApiCategoryItem> {
  const res = await request<ApiCategoryItem>(`/admin/categories/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function deleteAdminCategory(id: number): Promise<void> {
  await request(`/admin/categories/${id}`, { method: 'DELETE' });
}

export async function listAdminSubcategories(categoryId?: number): Promise<ApiSubcategoryItem[]> {
  const qs = categoryId ? `?categoryId=${categoryId}` : '';
  const res = await request<ApiSubcategoryItem[]>(`/admin/subcategories${qs}`, { method: 'GET' });
  return Array.isArray(res.data) ? res.data : [];
}

export async function createAdminSubcategory(payload: CreateSubcategoryInput): Promise<ApiSubcategoryItem> {
  const res = await request<ApiSubcategoryItem>('/admin/subcategories', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateAdminSubcategory(id: number, payload: UpdateSubcategoryInput): Promise<ApiSubcategoryItem> {
  const res = await request<ApiSubcategoryItem>(`/admin/subcategories/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function deleteAdminSubcategory(id: number): Promise<void> {
  await request(`/admin/subcategories/${id}`, { method: 'DELETE' });
}
