import { request } from '../../core/api/apiClient';

export interface MobileCustomer {
  id: string;
  fullName: string;
  email: string | null;
  mobile: string | null;
  businessName: string | null;
  status: string;
  createdAt: string;
  orders: number;
  mobileVerified: boolean;
  emailVerified: boolean;
  location: { cityDistrict: string; state: string } | null;
}

export const filters = { all: 'All customers', active: 'Active', verified: 'Verified contact', ordered: 'With orders' };
export type Filter = keyof typeof filters;
interface Directory {
  items: MobileCustomer[];
  counts: Record<Filter, number>;
  total: number;
}

export async function listCustomers(filter: Filter, search: string, page: number, limit: number) {
  const params = new URLSearchParams({ filter, search, page: String(page), limit: String(limit) });
  return (await request<Directory>('/admin/customers?' + params, { method: 'GET' })).data;
}

interface CustomerOrder {
  id: string;
  orderNumber: string;
  placedAt: string;
  status: string;
  paymentMethod: string;
  grandTotal: string;
  items: { productName: string; quantity: number }[];
}

export async function customerOrders(id: string, page: number, limit: number) {
  return (await request<{ orders: CustomerOrder[]; total: number }>(
    `/admin/customers/${encodeURIComponent(id)}/orders?page=${page}&limit=${limit}`, { method: 'GET' }
  )).data;
}
