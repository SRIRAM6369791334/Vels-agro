import { request } from './apiClient';

export type ApiOrderStatus =
  | 'PAYMENT_PENDING'
  | 'PLACED'
  | 'CONFIRMED'
  | 'PACKED'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED';

export interface ApiOrderItemLine {
  id: number;
  productId: number;
  productName: string;
  sku: string;
  partNumber: string | null;
  hsnCode: string | null;
  gstRate: number;
  mrp: number;
  unitPrice: number;
  quantity: number;
  couponDiscount: number;
  lineTotal: number;
  cancelledQuantity: number;
  returnWindowDays: number | null;
}

export interface ApiInvoiceItem {
  id: number;
  invoiceNumber: string;
  documentType: string;
  orderId: number;
  sellerName: string;
  sellerGstin: string | null;
  supplyState: string;
  placeOfSupply: string;
  taxableAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  shippingAmount: number;
  totalAmount: number;
  status: string;
  issuedAt: string | null;
}

export interface ApiOrderItem {
  id: number;
  orderNumber: string;
  customerId: number;
  customer?: {
    id: number;
    fullName: string;
    mobile: string | null;
    email: string | null;
  };
  paymentMethod: 'ONLINE' | 'COD';
  status: ApiOrderStatus;
  totals: {
    itemsMrpTotal: number;
    itemsTotal: number;
    couponCode: string | null;
    couponDiscountTotal: number;
    shippingCharge: number;
    taxIncluded: number;
    grandTotal: number;
    shippingRateSource: string;
  };
  shippingAddress: {
    fullName: string;
    phone: string;
    addressLine: string;
    area: string;
    landmark: string | null;
    cityDistrict: string;
    state: string;
    pincode: string;
  };
  tracking: {
    courierName: string | null;
    trackingNumber: string | null;
    trackingUrl: string | null;
  };
  payment: {
    id: number;
    method: string;
    status: string;
    amount: number;
    gateway: string;
    gatewayOrderId: string | null;
    gatewayPaymentId: string | null;
    gatewayMethod: string | null;
    paidAt: string | null;
  } | null;
  invoice: ApiInvoiceItem | null;
  items: ApiOrderItemLine[];
  statusHistory?: Array<{
    fromStatus: string | null;
    toStatus: string;
    note: string | null;
    changedByType: string;
    createdAt: string;
  }>;
  placedAt?: string | null;
  createdAt?: string | null;
}

export async function listAdminOrders(params?: {
  page?: number;
  limit?: number;
  status?: ApiOrderStatus;
  paymentMethod?: 'ONLINE' | 'COD';
  search?: string;
}): Promise<{ items: ApiOrderItem[]; meta: { page: number; limit: number; total: number; totalPages: number } }> {
  const qs = new URLSearchParams();
  if (params?.page) qs.set('page', String(params.page));
  if (params?.limit) qs.set('limit', String(params.limit));
  if (params?.status) qs.set('status', params.status);
  if (params?.paymentMethod) qs.set('paymentMethod', params.paymentMethod);
  if (params?.search?.trim()) qs.set('search', params.search.trim());
  const q = qs.toString();
  const res = await request<{ items: ApiOrderItem[]; meta: { page: number; limit: number; total: number; totalPages: number } }>(
    `/admin/orders${q ? `?${q}` : ''}`
  );
  return res.data || { items: [], meta: { page: 1, limit: 20, total: 0, totalPages: 1 } };
}

export async function getAdminOrderById(id: number): Promise<ApiOrderItem> {
  const res = await request<ApiOrderItem>(`/admin/orders/${id}`);
  return res.data;
}

export async function transitionAdminOrder(
  id: number,
  payload: {
    status: 'CONFIRMED' | 'PACKED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
    note?: string;
    courierName?: string;
    trackingNumber?: string;
    trackingUrl?: string;
  }
): Promise<ApiOrderItem> {
  const res = await request<ApiOrderItem>(`/admin/orders/${id}/transition`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateAdminOrderPayment(
  id: number,
  payload: {
    status: 'PAID' | 'COD_COLLECTED' | 'FAILED' | 'REFUNDED';
    gatewayMethod?: string;
    note?: string;
  }
): Promise<ApiOrderItem> {
  const res = await request<ApiOrderItem>(`/admin/orders/${id}/payment`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function listAdminInvoices(params?: { page?: number; limit?: number }): Promise<{
  items: ApiInvoiceItem[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}> {
  const qs = new URLSearchParams();
  if (params?.page) qs.set('page', String(params.page));
  if (params?.limit) qs.set('limit', String(params.limit));
  const q = qs.toString();
  const res = await request<any>(`/admin/invoices${q ? `?${q}` : ''}`);
  return res.data || { items: [], meta: { page: 1, limit: 20, total: 0, totalPages: 1 } };
}

export interface ApiShipmentItem {
  shipmentId: number;
  status: string;
  courier: string | null;
  awb: string | null;
  trackingUrl: string | null;
  estimatedDeliveryDate: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  events: Array<{
    status: string;
    label: string | null;
    location: string | null;
    at: string;
  }>;
}

export async function createAdminShipment(
  orderId: number,
  payload?: { courierId?: string }
): Promise<ApiShipmentItem> {
  const res = await request<ApiShipmentItem>(`/admin/orders/${orderId}/shipments`, {
    method: 'POST',
    body: JSON.stringify(payload ?? {}),
  });
  return res.data;
}

export async function fetchAdminInvoiceHtml(invoiceId: number): Promise<string> {
  const baseUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
  const token = localStorage.getItem('Vels:token');
  const res = await fetch(`${baseUrl}/admin/invoices/${invoiceId}/html`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch GST invoice (${res.status})`);
  }
  return res.text();
}
