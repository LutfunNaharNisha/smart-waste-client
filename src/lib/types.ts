export type Role = "CUSTOMER" | "OPERATOR" | "ADMIN";

export interface UserProfile {
  id: string;
  name?: string | null;
  email: string;
  phone?: string | null;
  image?: string | null;
  role: Role | string;
  status?: string;
  emailVerified?: boolean;
  createdAt?: string;
}

export interface Category {
  _id: string;
  name: string;
  slug?: string;
  description: string;
  image: string;
  examples?: string[];
  pricePerKg: number;
  isActive: boolean;
  createdAt?: string;
}

export interface ServiceArea {
  _id: string;
  name: string;
  city: string;
  description?: string;
  isActive: boolean;
}

export interface RecyclingCenter {
  _id: string;
  name: string;
  address?: string;
  city?: string;
  phone?: string;
  description?: string;
  isActive: boolean;
}

export interface RequestItem {
  categoryId: string;
  categoryName: string;
  pricePerKg: number;
  estimatedWeight: number;
  description?: string;
  image?: string;
  actualWeight?: number | null;
  recyclableWeight?: number | null;
  nonRecyclableWeight?: number | null;
  recyclingCenterId?: string | null;
  recyclingCenterName?: string;
  processingNotes?: string;
  processingStatus?: "PENDING" | "PROCESSED";
}

export type RequestStatus =
  | "REQUESTED" | "APPROVED" | "REJECTED" | "SCHEDULED" | "COLLECTED"
  | "AWAITING_PAYMENT" | "PAID" | "COMPLETED" | "CANCELLED";
export type PaymentStatus = "UNPAID" | "PENDING" | "PAID" | "FAILED";

export interface CollectionRequest {
  _id: string;
  requestNumber: string;
  customerId: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  operatorId?: string | null;
  operatorName?: string;
  operatorEmail?: string;
  items: RequestItem[];
  estimatedFee: number;
  finalFee?: number | null;
  pickupAddress: string;
  areaId?: string;
  areaName?: string;
  city?: string;
  preferredDate: string;
  preferredTimeSlot: string;
  confirmedDate?: string | null;
  confirmedTimeSlot?: string;
  instructions?: string;
  collectionProofImage?: string;
  collectionNotes?: string;
  collectedAt?: string | null;
  recyclingNotes?: string;
  status: RequestStatus;
  paymentStatus: PaymentStatus;
  rejectionReason?: string;
  cancellationReason?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Payment {
  _id: string;
  requestId: string;
  requestNumber?: string;
  customerId: string;
  customerName?: string;
  customerEmail?: string;
  amount: number;
  currency?: string;
  method?: string;
  status: "PENDING" | "PAID" | "FAILED" | "CANCELLED";
  stripeSessionId?: string | null;
  transactionId?: string | null;
  paidAt?: string | null;
  createdAt: string;
}

export interface AppNotification {
  _id: string;
  userId: string;
  title: string;
  message: string;
  type?: string;
  requestId?: string;
  requestNumber?: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface Operator {
  id: string;
  name?: string | null;
  email: string;
  phone?: string | null;
  image?: string | null;
  role: string;
  status?: string;
  assignedCount?: number;
  completedCount?: number;
  collectedCount?: number;
  createdAt?: string;
}

export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const TIME_SLOTS = [
  "08:00 AM – 10:00 AM",
  "10:00 AM – 12:00 PM",
  "12:00 PM – 02:00 PM",
  "02:00 PM – 04:00 PM",
  "04:00 PM – 06:00 PM",
  "06:00 PM – 08:00 PM",
];

export function dashboardPathForRole(role?: string | null): string {
  if (role === "ADMIN") return "/admin/dashboard";
  if (role === "OPERATOR") return "/operator/dashboard";
  return "/dashboard";
}
