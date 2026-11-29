import type { Metadata } from "next";
import { LegalDocumentView } from "@/components/legal/legal-document";
import { LEGAL_LABEL } from "@/lib/legal";
import { getLegalDocument } from "@/lib/server/legal";

export const metadata: Metadata = { title: "Terms & Conditions — WelcomeMe" };

/**
 * Rendered per request, never at build time: the build cannot reach the
 * private backend, so a pre-render would bake in the "couldn't be loaded"
 * note. The fetch itself is cached for a minute (src/lib/server/legal.ts).
 */
export const dynamic = "force-dynamic";

export default async function TermsPage() {
  return <LegalDocumentView document={await getLegalDocument("terms")} type="TERMS" fallbackTitle={LEGAL_LABEL.TERMS} />;
}
