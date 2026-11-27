import { api } from "./client";
import type {
  ActivationPlan,
  CheckoutSession,
  InvitationContent,
  MediaView,
  OccasionOption,
  OrderView,
  RsvpRow,
  SiteDetail,
  SiteView,
  TemplateSummary,
} from "./types";

export const catalogApi = {
  occasions: () => api.getAnonymous<OccasionOption[]>("/occasions"),
  templates: (occasion?: string) =>
    api.getAnonymous<TemplateSummary[]>(`/templates${occasion ? `?occasion=${encodeURIComponent(occasion)}` : ""}`),
  plan: () => api.getAnonymous<ActivationPlan>("/activation/plan"),
};

export const sitesApi = {
  list: () => api.get<SiteView[]>("/sites"),
  get: (id: string) => api.get<SiteDetail>(`/sites/${id}`),
  create: (input: { templateKey: string; title?: string; slug?: string }) => api.post<SiteDetail>("/sites", input),
  update: (id: string, input: { title?: string; slug?: string; templateKey?: string; content?: InvitationContent }) =>
    api.patch<SiteDetail>(`/sites/${id}`, input),
  publish: (id: string) => api.post<SiteDetail>(`/sites/${id}/publish`),
  unpublish: (id: string) => api.post<SiteDetail>(`/sites/${id}/unpublish`),
  remove: (id: string) => api.delete<void>(`/sites/${id}`),
  checkSlug: (slug: string, siteId?: string) =>
    api.get<{ slug: string; available: boolean; reason?: string }>(
      `/sites/slug-check?slug=${encodeURIComponent(slug)}${siteId ? `&siteId=${siteId}` : ""}`,
    ),

  media: (id: string) => api.get<MediaView[]>(`/sites/${id}/media`),
  uploadMedia: (id: string, file: File) => {
    const form = new FormData();
    form.append("file", file);
    return api.upload<MediaView>(`/sites/${id}/media`, form);
  },
  removeMedia: (id: string, mediaId: string) => api.delete<void>(`/sites/${id}/media/${mediaId}`),

  rsvps: (id: string) =>
    api.get<{ summary: { attending: number; notAttending: number; maybe: number; expectedGuests: number }; rsvps: RsvpRow[] }>(
      `/sites/${id}/rsvps`,
    ),

  checkout: (id: string) => api.post<CheckoutSession>(`/sites/${id}/activation/checkout`),
  verify: (input: { providerOrderId: string; providerPaymentId: string; signature: string }) =>
    api.post<OrderView>("/activation/verify", input),
  order: (orderId: string) => api.get<OrderView>(`/orders/${orderId}`),
  /** Development only (PAYMENT_DRIVER=stub). */
  simulatePayment: (orderId: string) => api.post<OrderView>(`/dev/orders/${orderId}/simulate-payment`),
};
