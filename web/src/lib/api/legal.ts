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
  /** Only from the accept screen, after the user ticked each box (LegalGate). The server picks the version. */
  accept: (input: AcceptInput) =>
    api.post<{ recorded: { type: LegalType; version: string; acceptedAt: string }[] }>("/legal/accept", input),
};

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
  /** Mandatory acceptance on or off (audited). */
  setSettings: (input: { acceptanceRequired: boolean }) => api.put<{ enforced: boolean }>("/admin/legal/settings", input),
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
