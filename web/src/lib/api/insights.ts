import { api } from "./client";

export type RangeKey = "7d" | "30d" | "90d" | "365d" | "all";
export type OrderStatus = "PENDING" | "PAID" | "FAILED" | "EXPIRED" | "PARTIALLY_REFUNDED" | "REFUNDED";
export type AccessState = "ACTIVE" | "TRIAL" | "LOCKED";

export interface InsightsOverview {
  range: RangeKey;
  start: string;
  bucket: "day" | "month";
  users: { total: number; new: number; signedIn: number };
  sites: {
    total: number;
    draft: number;
    published: number;
    inTrial: number;
    locked: number;
    activated: number;
    createdInRange: number;
    publishedInRange: number;
    activatedInRange: number;
  };
  visits: { views: number; lockedAttempts: number };
  rsvps: { replies: number; attendingGuests: number };
  revenue: { paidOrders: number; grossMinor: string; refunds: number; refundedMinor: string; netMinor: string };
  checkout: { started: number; paid: number };
  paymentTests: { paid: number; amountMinor: string };
  emails: Record<string, number>;
  needsReview: number;
  series: {
    labels: string[];
    signups: number[];
    sitesCreated: number[];
    sitesPublished: number[];
    views: number[];
    lockedAttempts: number[];
    revenueMinor: number[];
  };
}

export interface Page<T> {
  total: number;
  page: number;
  pageSize: number;
  items: T[];
}

export interface PaymentRow {
  orderId: string;
  orderNumber: string;
  status: OrderStatus;
  isTest: boolean;
  planName: string;
  amountMinor: string;
  refundedMinor: string;
  buyer: { userId: string; name: string; email: string };
  site: { id: string; title: string; slug: string } | null;
  method: string | null;
  providerPaymentId: string | null;
  needsReview: boolean;
  reviewReason: string | null;
  createdAt: string;
  paidAt: string | null;
}

export interface UserRow {
  userId: string;
  name: string;
  email: string;
  status: string;
  signUp: string;
  createdAt: string;
  lastLoginAt: string | null;
  sites: number;
  paidOrders: number;
  paidMinor: string;
}

export interface SiteRow {
  siteId: string;
  title: string;
  slug: string;
  occasion: string;
  template: string;
  status: "DRAFT" | "PUBLISHED" | "UNPUBLISHED";
  access: AccessState | null;
  owner: { userId: string; name: string; email: string };
  createdAt: string;
  firstPublishedAt: string | null;
  activatedAt: string | null;
  eventDate: string | null;
  views: number;
  lockedAttempts: number;
  rsvps: number;
}

export interface UserDetail {
  user: {
    userId: string;
    name: string;
    email: string;
    status: string;
    signUp: string;
    createdAt: string;
    lastLoginAt: string | null;
    emailVerifiedAt: string | null;
  };
  sites: {
    siteId: string;
    title: string;
    slug: string;
    template: string;
    status: string;
    access: AccessState | null;
    createdAt: string;
    views: number;
    lockedAttempts: number;
    rsvps: number;
    photos: number;
  }[];
  orders: {
    orderId: string;
    orderNumber: string;
    status: OrderStatus;
    isTest: boolean;
    amountMinor: string;
    site: string | null;
    method: string | null;
    createdAt: string;
    paidAt: string | null;
  }[];
  acceptances: { type: string; version: string; kind: string; context: string; acceptedAt: string }[];
  timeline: { at: string; what: string; detail?: string }[];
}

const qs = (params: Record<string, string | number | boolean | undefined>) => {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value !== undefined && value !== "") search.set(key, String(value));
  return search.toString();
};

/** The admin dashboard (read-only). */
export const insightsApi = {
  overview: (range: RangeKey) => api.get<InsightsOverview>(`/admin/insights/overview?${qs({ range })}`),
  payments: (f: { page: number; search?: string; tests?: boolean; status?: OrderStatus }) =>
    api.get<Page<PaymentRow>>(`/admin/insights/payments?${qs(f)}`),
  users: (f: { page: number; search?: string }) => api.get<Page<UserRow>>(`/admin/insights/users?${qs(f)}`),
  user: (id: string) => api.get<UserDetail>(`/admin/insights/users/${id}`),
  sites: (f: { page: number; search?: string; sort?: "recent" | "views" }) => api.get<Page<SiteRow>>(`/admin/insights/sites?${qs(f)}`),
};

/** "₹1,23,450" from paise. */
export const inr = (minor: string | number) =>
  `₹${(Number(minor) / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

/** "30 Nov, 4:05 pm" in India time. */
export const istDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

export const istDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
