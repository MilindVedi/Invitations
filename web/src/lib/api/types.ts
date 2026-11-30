/** Shapes returned by the WelcomeMe API. Mirrors the backend; keep in step. */

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  hasPassword: boolean;
  roles: string[];
}

export interface AuthSession {
  user: AuthUser;
  tokens: { accessToken: string; refreshToken: string; tokenType: "Bearer"; expiresIn: string };
}

export type Occasion = "ENGAGEMENT" | "WEDDING" | "BIRTHDAY" | "ANNIVERSARY" | "BABY_SHOWER" | "HOUSEWARMING" | "OTHER";
export type AccessState = "ACTIVE" | "TRIAL" | "LOCKED";

export interface OccasionOption {
  key: Occasion;
  label: string;
  templateCount: number;
}

export interface TemplateSummary {
  key: string;
  occasion: Occasion;
  name: string;
  description: string | null;
  previewImageUrl: string | null;
  sections: string[];
  isPremium: boolean;
}

export interface InvitationEvent {
  id: string;
  name: string;
  startsAt: string;
  endsAt?: string;
  venueName?: string;
  address?: string;
  mapUrl?: string;
  dressCode?: string;
  notes?: string;
}

/** backend/src/modules/sites/domain/content.ts — schemaVersion 1. */
export interface InvitationContent {
  schemaVersion: 1;
  hero: {
    title: string;
    subtitle?: string;
    invocation?: string;
    milestone?: string;
    coverMediaId?: string | null;
    /** A photo set into the design (templates with features.patternPhoto); others ignore it. */
    patternMediaId?: string | null;
  };
  hosts: { name: string; role?: string; photoMediaId?: string | null }[];
  message?: string;
  events: InvitationEvent[];
  story: { title: string; date?: string; text?: string; mediaId?: string | null }[];
  gallery: string[];
  rsvp: { enabled: boolean; deadline?: string; note?: string };
  contacts: { name: string; phone: string; label?: string }[];
  /** "With best compliments from" — optional; older content has none. */
  compliments?: { title?: string; names: string[] };
  theme: { palette?: string; font?: string };
  hiddenSections: string[];
}

export interface SiteView {
  id: string;
  slug: string;
  title: string;
  occasion: Occasion;
  templateKey: string;
  status: "DRAFT" | "PUBLISHED";
  access: AccessState;
  trialEndsAt: string | null;
  activatedAt: string | null;
  publicUrl: string;
  firstPublishedAt: string | null;
  lastPublishedAt: string | null;
  hasUnpublishedChanges: boolean;
  eventDate: string | null;
  lockedViewsTotal: number;
  rsvpCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface SiteDetail extends SiteView {
  content: InvitationContent;
}

export interface MediaView {
  id: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
}

export type PublicSite =
  | {
      state: "ACTIVE" | "TRIAL";
      slug: string;
      occasion: Occasion;
      templateKey: string;
      sections: string[];
      content: InvitationContent;
      media: Record<string, string>;
      rsvpOpen: boolean;
      trialEndsAt: string | null;
    }
  | { state: "LOCKED"; slug: string; occasion: Occasion; title: string };

export interface ActivationPlan {
  key: string;
  name: string;
  description: string | null;
  amountMinor: string;
  currency: string;
  display: string;
  trialMinutes: number;
}

export interface CheckoutSession {
  orderId: string;
  orderNumber: string;
  providerOrderId: string;
  keyId: string;
  amountMinor: string;
  currency: string;
  driver: "razorpay" | "stub";
  planName: string;
  prefill: { name: string; email: string };
}

export interface OrderView {
  orderId: string;
  orderNumber: string;
  status: "PENDING" | "PAID" | "FAILED" | "EXPIRED" | "PARTIALLY_REFUNDED" | "REFUNDED";
  siteId: string | null;
  siteActivated: boolean;
}

export interface RsvpRow {
  id: string;
  name: string;
  phone: string | null;
  response: "ATTENDING" | "NOT_ATTENDING" | "MAYBE";
  guestCount: number;
  message: string | null;
  createdAt: string;
}
