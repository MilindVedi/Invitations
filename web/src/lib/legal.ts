/**
 * Legal documents — the shapes the API returns and the names and paths the
 * site uses for them. Shared by the server-rendered policy pages, the consent
 * checkboxes and the admin panel. The text itself is never here: it is written
 * in the admin panel and versioned on the backend (as in JSMF).
 */

export type LegalType = "TERMS" | "PRIVACY" | "REFUND" | "DELIVERY" | "CONTACT";
/** The lowercase form used in API and archive URLs. */
export type LegalSlug = "terms" | "privacy" | "refund" | "delivery" | "contact";
export type ChangeKind = "MAJOR" | "MINOR";

export const LEGAL_TYPES: LegalType[] = ["TERMS", "PRIVACY", "REFUND", "DELIVERY", "CONTACT"];

export const LEGAL_LABEL: Record<LegalType, string> = {
  TERMS: "Terms & Conditions",
  PRIVACY: "Privacy Policy",
  REFUND: "Refund & Cancellation Policy",
  DELIVERY: "Delivery Policy",
  CONTACT: "Contact Us",
};

/** Where each document's current version lives on the site. */
export const LEGAL_PAGE_PATH: Record<LegalType, string> = {
  TERMS: "/terms",
  PRIVACY: "/privacy",
  REFUND: "/refund-policy",
  DELIVERY: "/delivery-policy",
  CONTACT: "/contact",
};

export const legalSlug = (type: LegalType): LegalSlug => type.toLowerCase() as LegalSlug;

export function legalTypeFromSlug(slug: string): LegalType | null {
  const upper = slug.toUpperCase();
  return (LEGAL_TYPES as string[]).includes(upper) ? (upper as LegalType) : null;
}

/** `body` is plain text: blank line = paragraph, "- " = bullet, [text](url) = link. Never HTML. */
export interface LegalSection {
  id: string;
  heading: string;
  body: string;
}

export interface LegalDocument {
  id: string;
  type: LegalType;
  version: string;
  title: string;
  sections: LegalSection[];
  changeKind: ChangeKind;
  changeSummary: string | null;
  effectiveAt: string;
  publishedAt: string;
}

export interface LegalVersionSummary {
  version: string;
  title: string;
  changeKind: ChangeKind;
  changeSummary: string | null;
  effectiveAt: string;
  publishedAt: string;
}

/** GET /legal/me — where the signed-in user stands with each document. */
export interface LegalMe {
  enforced: boolean;
  documents: {
    type: LegalType;
    current: { version: string; title: string; effectiveAt: string; changeKind: ChangeKind; changeSummary: string | null };
    accepted: { version: string; acceptedAt: string } | null;
    upToDate: boolean;
    hasUpdate: boolean;
    required: boolean;
  }[];
}

export type AcceptanceContext = "SIGNUP" | "RE_ACCEPT" | "CHECKOUT";

/* ---------- admin ---------- */

export interface AdminLegalOverview {
  enforced: boolean;
  documents: {
    type: LegalType;
    current: { id: string; version: string; title: string; effectiveAt: string; publishedAt: string } | null;
    scheduled: { id: string; version: string; effectiveAt: string }[];
    draft: { id: string; title: string; updatedAt: string; basedOnVersionId: string | null } | null;
    publishedCount: number;
  }[];
  coverage: { type: LegalType; baselineVersion: string | null; currentVersion: string | null; accepted: number; totalUsers: number }[];
}

export interface AdminLegalVersionRow {
  id: string;
  version: string | null;
  status: "DRAFT" | "PUBLISHED";
  title: string;
  changeKind: ChangeKind | null;
  changeSummary: string | null;
  contentHash: string | null;
  effectiveAt: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  basedOn: { version: string | null } | null;
  createdBy: { name: string; email: string } | null;
  publishedBy: { name: string; email: string } | null;
  _count: { acceptances: number };
}

export interface AdminLegalVersionDetail extends AdminLegalVersionRow {
  sections: LegalSection[];
  /** Part of the full row; set on a draft restored from an older version. */
  basedOnVersionId?: string | null;
}

export interface AdminAcceptancePage {
  total: number;
  page: number;
  pageSize: number;
  items: {
    id: string;
    kind: string;
    context: AcceptanceContext | string;
    orderId: string | null;
    acceptedAt: string;
    ipAddress: string | null;
    userAgent: string | null;
    user: { id: string; name: string; email: string };
    version: { id: string; type: LegalType; version: string };
  }[];
}

export interface AdminPricing {
  key: string;
  name: string;
  description: string | null;
  amountMinor: string;
  currency: string;
  display: string;
}

/* ---------- formatting ---------- */

/** "29 Nov 2026" in India time — effective dates are calendar days to readers. */
export function legalDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
}

export function legalDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });
}
