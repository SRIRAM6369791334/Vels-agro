import { request } from './apiClient';
import { resolveCategoryImageUrl, validateCategoryImageFile } from './categoryService';

export { validateCategoryImageFile, resolveCategoryImageUrl };

export interface ApiProductImageItem {
  id: number;
  productId: number;
  imageUrl: string | null;
  hasUploadedImage: boolean;
  imageMime: string | null;
  imageWidth: number | null;
  imageHeight: number | null;
  imageSizeBytes: number | null;
  sortOrder: number;
  isPrimary: boolean;
}

export interface ApiProductItem {
  id: number;
  brandId: number | null;
  brandName: string | null;
  brandSlug: string | null;
  categoryId: number;
  categoryName: string | null;
  categorySlug: string | null;
  subcategoryId: number | null;
  subcategoryName: string | null;
  subcategorySlug: string | null;
  sku: string;
  partNumber: string | null;
  modelCode: string | null;
  name: string;
  slug: string;
  description: string | null;
  specifications: Array<{ label: string; value: string }> | Record<string, string | number | boolean> | null;
  compatibleModels: string | null;
  hsnCode: string | null;
  mrp: number;
  sellingPrice: number;
  price: number;
  discountPct: number;
  wholesalePrice?: number | null;
  costPrice?: number | null;
  gstRate: number;
  stockQty: number;
  inStock: boolean;
  stockStatus: 'in_stock' | 'low_stock' | 'out_of_stock';
  lowStockThreshold: number;
  weightKg: number;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  isReturnable: boolean;
  returnWindowDays: number | null;
  sortOrder: number;
  isFeatured: boolean;
  isActive: boolean;
  imageUrl: string | null;
  images: ApiProductImageItem[];
  createdAt: string | null;
  updatedAt: string | null;
}

export interface CreateProductInput {
  brandId?: number | null;
  categoryId: number;
  subcategoryId?: number | null;
  sku: string;
  partNumber?: string | null;
  modelCode?: string | null;
  name: string;
  slug?: string | null;
  description?: string | null;
  specifications?: Array<{ label: string; value: string }> | Record<string, string | number | boolean> | null;
  compatibleModels?: string | null;
  hsnCode?: string | null;
  mrp: number;
  sellingPrice: number;
  wholesalePrice?: number | null;
  costPrice?: number | null;
  gstRate?: number;
  stockQty?: number;
  lowStockThreshold?: number;
  weightKg?: number;
  lengthCm?: number;
  widthCm?: number;
  heightCm?: number;
  isReturnable?: boolean;
  returnWindowDays?: number | null;
  sortOrder?: number;
  isFeatured?: boolean;
  isActive?: boolean;
  imageDataUrl?: string | null;
  imageUrl?: string | null;
  images?: Array<{ imageDataUrl?: string | null; imageUrl?: string | null; isPrimary?: boolean; sortOrder?: number }>;
}

export type UpdateProductInput = Partial<Omit<CreateProductInput, 'stockQty' | 'images'>> & {
  clearImage?: boolean;
};

export interface ProductListFilters {
  brandId?: number;
  categoryId?: number;
  subcategoryId?: number;
  isActive?: boolean;
  isFeatured?: boolean;
  stockStatus?: 'in_stock' | 'low_stock' | 'out_of_stock';
  search?: string;
  sort?: 'order' | 'newest' | 'price_asc' | 'price_desc' | 'stock_asc' | 'name';
}

export async function listAdminProducts(filters: ProductListFilters = {}): Promise<ApiProductItem[]> {
  const qs = new URLSearchParams();
  if (filters.brandId) qs.set('brandId', String(filters.brandId));
  if (filters.categoryId) qs.set('categoryId', String(filters.categoryId));
  if (filters.subcategoryId) qs.set('subcategoryId', String(filters.subcategoryId));
  if (filters.isActive !== undefined) qs.set('isActive', String(filters.isActive));
  if (filters.isFeatured !== undefined) qs.set('isFeatured', String(filters.isFeatured));
  if (filters.stockStatus) qs.set('stockStatus', filters.stockStatus);
  if (filters.search?.trim()) qs.set('search', filters.search.trim());
  if (filters.sort) qs.set('sort', filters.sort);

  const query = qs.toString();
  const res = await request<ApiProductItem[]>(`/admin/products${query ? `?${query}` : ''}`, {
    method: 'GET',
  });
  return Array.isArray(res.data) ? res.data : [];
}

export async function getAdminProductById(id: number): Promise<ApiProductItem> {
  const res = await request<ApiProductItem>(`/admin/products/${id}`, { method: 'GET' });
  return res.data;
}

export async function createAdminProduct(payload: CreateProductInput): Promise<ApiProductItem> {
  const res = await request<ApiProductItem>('/admin/products', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateAdminProduct(id: number, payload: UpdateProductInput): Promise<ApiProductItem> {
  const res = await request<ApiProductItem>(`/admin/products/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function deleteAdminProduct(id: number): Promise<void> {
  await request(`/admin/products/${id}`, { method: 'DELETE' });
}

export async function adjustProductStock(
  id: number,
  payload: { delta: number; reason: string; reference?: string | null }
): Promise<ApiProductItem> {
  const res = await request<ApiProductItem>(`/admin/products/${id}/stock/adjust`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function addProductImage(
  id: number,
  payload: { imageDataUrl?: string | null; imageUrl?: string | null; isPrimary?: boolean; sortOrder?: number }
): Promise<ApiProductImageItem> {
  const res = await request<ApiProductImageItem>(`/admin/products/${id}/images`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function deleteProductImage(productId: number, imageId: number): Promise<void> {
  await request(`/admin/products/${productId}/images/${imageId}`, { method: 'DELETE' });
}

export async function reorderProductImages(productId: number, imageIds: number[]): Promise<ApiProductImageItem[]> {
  const res = await request<ApiProductImageItem[]>(`/admin/products/${productId}/images/reorder`, {
    method: 'PUT',
    body: JSON.stringify({ imageIds }),
  });
  return Array.isArray(res.data) ? res.data : [];
}
