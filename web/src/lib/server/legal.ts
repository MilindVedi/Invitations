import type { ActivationPlan } from "@/lib/api/types";
import type { LegalDocument, LegalSlug, LegalVersionSummary } from "@/lib/legal";
import { backendGet } from "./backend";

/**
 * Legal documents (and the price) for the server-rendered pages, as in JSMF
 * main-web's lib/server/legal.ts. The text is managed in the admin panel and
 * versioned on the backend, so these pages fetch it rather than carrying a
 * copy — a stale copy here would be a policy nobody published.
 *
 * Each returns null when the backend cannot be reached or has nothing
 * published; the page then says so calmly instead of guessing.
 */

/** One request a minute however many visitors; a newly published version shows within that. */
const REVALIDATE_SECONDS = 60;

async function get<T>(path: string): Promise<T | null> {
  const result = await backendGet<T>(path, { revalidate: REVALIDATE_SECONDS });
  return result.ok ? result.data : null;
}

export function getLegalDocument(slug: LegalSlug): Promise<LegalDocument | null> {
  return get<LegalDocument>(`/legal/documents/${slug}`);
}

export function getLegalVersions(slug: LegalSlug): Promise<LegalVersionSummary[] | null> {
  return get<LegalVersionSummary[]>(`/legal/documents/${slug}/versions`);
}

export function getLegalVersion(slug: LegalSlug, version: string): Promise<LegalDocument | null> {
  return get<LegalDocument>(`/legal/documents/${slug}/versions/${encodeURIComponent(version)}`);
}

export function getActivationPlan(): Promise<ActivationPlan | null> {
  return get<ActivationPlan>("/activation/plan");
}
