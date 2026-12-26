import {store} from '../../core/store';
import {request} from '../../core/api/apiClient';
// Vels Agro Enterprise — Reviews & Ratings Data Store (Section 22)
// Real Tamil Nadu Agro Machinery Reviews, Verified Farmer Credentials, & Feedback Tickets

export interface ReviewItem {
  id: string;
  customerName: string;
  customerType: 'farmer' | 'dealer' | 'contractor';
  location: string;
  verifiedBuyer: boolean;
  verifiedFarmer: boolean;
  landholdingAcres?: number;
  productId: string;
  productName: string;
  productCategory: string;
  productImage: string;
  rating: number; // 1 to 5
  title: string;
  comment: string;
  photos: string[];
  date: number; // timestamp
  status: 'pending' | 'approved' | 'rejected' | 'flagged';
  rejectionReason?: string;
  helpfulCount: number;
  adminReply?: {
    author: string;
    role: string;
    replyText: string;
    date: number;
  };
  tags: string[];
}

export interface FeedbackTicket {
  id: string;
  customerName: string;
  phone: string;
  village: string;
  district: string;
  machineModel: string;
  serialOrVin: string;
  category: 'service_request' | 'part_performance' | 'mileage_fuel' | 'hydraulic_issue' | 'delivery_feedback';
  subject: string;
  description: string;
  urgency: 'high' | 'medium' | 'standard';
  status: 'open' | 'in_progress' | 'resolved';
  createdDate: number;
  resolutionNotes?: string;
  assignedTechnician?: string;
  resolvedAt?: number;
}

const STORAGE_KEY_REVIEWS = 'vels_agro_reviews_v1';
const STORAGE_KEY_FEEDBACK = 'vels_agro_feedback_v1';


export function getStoredReviews(): ReviewItem[] {
  return (store.reviewRows ?? []).map(r=>({
    id:String(r.id), customerName:r.customer.fullName, customerType:'farmer', location:'',
    verifiedBuyer:r.verifiedBuyer, verifiedFarmer:false, productId:String(r.productId),
    productName:r.product.name, productCategory:r.product.sku, productImage:'',
    rating:r.rating, title:r.title || '',comment:r.comment || '',photos:[],
    date:Date.parse(r.createdAt),status:r.status.toLowerCase(),helpfulCount:r.helpful ?? 0
  }));
}

export async function moderateReview(review:ReviewItem, status:'approved'|'rejected') {
  await request('/admin/reviews/'+review.id+'/status',{
    method:'PATCH',body:JSON.stringify({status:status.toUpperCase()})
  });
  review.status=status;
  const row=store.reviewRows.find(r=>String(r.id)===review.id);
  if(row) row.status=status.toUpperCase();
}
export function getStoredFeedback(): FeedbackTicket[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_FEEDBACK);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to parse stored feedback', e);
  }
  return [];
}

export function saveStoredFeedback(items: FeedbackTicket[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_FEEDBACK, JSON.stringify(items));
  } catch (e) {
    console.error('Failed to save feedback', e);
  }
}
