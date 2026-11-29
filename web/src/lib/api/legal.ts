import { api } from "./client";
import type {
  AcceptanceContext,
  AdminAcceptancePage,
  AdminLegalOverview,
  AdminLegalVersionDetail,
  AdminLegalVersionRow,
  AdminPricing,
  ChangeKind,
  LegalMe,
  LegalSection,
  LegalType,
} from "@/lib/legal";
import { legalSlug } from "@/lib/legal";

export interface AcceptInput {
  documents: LegalType[];
  context: AcceptanceContext;
  orderId?: string;
}

export const legalApi = {
  me: () => api.get<LegalMe>("/legal/me"),
  accept: (input: AcceptInput) =>
    api.post<{ recorded: { type: LegalType; version: string; acceptedAt: string }[] }>("/legal/accept", input),
};

/**
 * Records a consent the user has just given by ticking a box. Never blocks
 * them: the account or the payment matters more than the receipt, and a
 * failure is only logged.
 */
export function recordAcceptance(input: AcceptInput): void {
  legalApi.accept(input).catch((error: unknown) => {
    console.warn("Could not record the legal acceptance", input, error);
  });
}

const PENDING_SIGNUP_CONSENT_KEY = "welcomeme.signupConsent";

/**
 * Google sign-up leaves the page, so the ticked box has to survive the round
 * trip: remembered here before leaving, and recorded by /auth/callback once
 * the session exists.
 */
export function rememberSignupConsent(): void {
  try {
    sessionStorage.setItem(PENDING_SIGNUP_CONSENT_KEY, "1");
  } catch {
    // Blocked storage: the acceptance simply is not recorded (never blocks sign-up).
  }
}

/** True once if the user ticked the sign-up box before going to Google. */
export function consumeSignupConsent(): boolean {
  try {
    const pending = sessionStorage.getItem(PENDING_SIGNUP_CONSENT_KEY) === "1";
    sessionStorage.removeItem(PENDING_SIGNUP_CONSENT_KEY);
    return pending;
  } catch {
    return false;
  }
}

export interface DraftInput {
  title: string;
  sections: LegalSection[];
  basedOnVersionId?: string | null;
}

export const adminLegalApi = {
  overview: () => api.get<AdminLegalOverview>("/admin/legal"),
  history: (type: LegalType) => api.get<AdminLegalVersionRow[]>(`/admin/legal/${legalSlug(type)}/versions`),
  version: (id: string) => api.get<AdminLegalVersionDetail>(`/admin/legal/versions/${id}`),
  saveDraft: (type: LegalType, input: DraftInput) => api.put<AdminLegalVersionDetail>(`/admin/legal/${legalSlug(type)}/draft`, input),
  discardDraft: (type: LegalType) => api.delete<void>(`/admin/legal/${legalSlug(type)}/draft`),
  publish: (type: LegalType, input: { changeKind: ChangeKind; changeSummary: string; effectiveAt?: string }) =>
    api.post<AdminLegalVersionDetail>(`/admin/legal/${legalSlug(type)}/draft/publish`, input),
  acceptances: (filter: { type?: LegalType; versionId?: string; search?: string; page: number; pageSize: number }) => {
    const params = new URLSearchParams({ page: String(filter.page), pageSize: String(filter.pageSize) });
    if (filter.type) params.set("type", filter.type);
    if (filter.versionId) params.set("versionId", filter.versionId);
    if (filter.search) params.set("search", filter.search);
    return api.get<AdminAcceptancePage>(`/admin/legal/acceptances?${params.toString()}`);
  },
};

export const adminPricingApi = {
  get: () => api.get<AdminPricing>("/admin/pricing"),
  /** Whole paise as a string, at least "100". */
  set: (amountMinor: string) => api.put<AdminPricing>("/admin/pricing", { amountMinor }),
};
