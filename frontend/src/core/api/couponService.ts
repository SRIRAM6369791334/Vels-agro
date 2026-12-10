import { request } from './apiClient';

export type ApiCouponDiscountType = 'FLAT' | 'PERCENT';
export type ApiCouponAudience = 'ALL' | 'CUSTOMER' | 'PARTNER_REFERRALS';
export type ApiCouponStatus = 'active' | 'inactive' | 'upcoming' | 'expired';

export interface ApiCouponItem {
  id: number;
  code: string;
  title: string;
  description: string | null;
  discountType: ApiCouponDiscountType;
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount: number | null;
  audience: ApiCouponAudience;
  customerId: number | null;
  partnerId: number | null;
  categoryId: number | null;
  categoryName: string | null;
  productId: number | null;
  productName: string | null;
  usageLimitTotal: number | null;
  usageLimitPerCustomer: number;
  usedCount: number;
  startsAt: string;
  endsAt: string;
  isActive: boolean;
  status: ApiCouponStatus;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface CreateCouponInput {
  code: string;
  title: string;
  description?: string | null;
  discountType: ApiCouponDiscountType;
  discountValue: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number | null;
  audience?: ApiCouponAudience;
  categoryId?: number | null;
  productId?: number | null;
  usageLimitTotal?: number | null;
  usageLimitPerCustomer?: number;
  startsAt: string;
  endsAt: string;
  isActive?: boolean;
}

export type UpdateCouponInput = Partial<CreateCouponInput>;

export interface ApiCouponUsageItem {
  id: number;
  couponId: number;
  customerId: number;
  orderId: number;
  discountAmount: number;
  createdAt: string;
  releasedAt: string | null;
  customer?: { id: number; fullName: string; mobile: string | null; email: string | null };
  order?: { id: number; orderNumber: string; grandTotal: number; status: string };
}

export async function listAdminCoupons(params?: {
  isActive?: 'true' | 'false';
  audience?: ApiCouponAudience;
  search?: string;
}): Promise<ApiCouponItem[]> {
  const qs = new URLSearchParams();
  if (params?.isActive) qs.set('isActive', params.isActive);
  if (params?.audience) qs.set('audience', params.audience);
  if (params?.search?.trim()) qs.set('search', params.search.trim());
  const q = qs.toString();
  const res = await request<ApiCouponItem[]>(`/admin/coupons${q ? `?${q}` : ''}`);
  return res.data || [];
}

export async function createAdminCoupon(payload: CreateCouponInput): Promise<ApiCouponItem> {
  const res = await request<ApiCouponItem>('/admin/coupons', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateAdminCoupon(id: number, payload: UpdateCouponInput): Promise<ApiCouponItem> {
  const res = await request<ApiCouponItem>(`/admin/coupons/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function deleteAdminCoupon(id: number): Promise<void> {
  await request(`/admin/coupons/${id}`, { method: 'DELETE' });
}

export async function getAdminCouponUsages(id: number): Promise<ApiCouponUsageItem[]> {
  const res = await request<ApiCouponUsageItem[]>(`/admin/coupons/${id}/usages`);
  return res.data || [];
}
