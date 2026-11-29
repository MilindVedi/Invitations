import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LegalDocumentView } from "@/components/legal/legal-document";
import { LEGAL_LABEL, LEGAL_PAGE_PATH, legalSlug, legalTypeFromSlug } from "@/lib/legal";
import { getLegalVersion } from "@/lib/server/legal";

type Props = { params: Promise<{ type: string; version: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { type: slug, version } = await params;
  const type = legalTypeFromSlug(slug);
  return {
    title: type ? `${LEGAL_LABEL[type]}, version ${decodeURIComponent(version)} — WelcomeMe` : "Earlier version — WelcomeMe",
    robots: { index: false },
  };
}

/** Per request, as the policy pages (see src/app/terms/page.tsx). */
export const dynamic = "force-dynamic";

/** One archived version of a document, exactly as it was published. */
export default async function LegalVersionPage({ params }: Props) {
  const { type: slug, version: raw } = await params;
  const type = legalTypeFromSlug(slug);
  if (!type) notFound();
  const version = decodeURIComponent(raw);

  return (
    <LegalDocumentView
      document={await getLegalVersion(legalSlug(type), version)}
      type={type}
      fallbackTitle={`${LEGAL_LABEL[type]}, version ${version}`}
      notice={
        <>
          You are reading version {version}, which may no longer apply.{" "}
          <Link href={LEGAL_PAGE_PATH[type]} className="font-semibold text-(--st-lamp) underline underline-offset-[0.2em]">
            Read the current version
          </Link>
        </>
      }
    />
  );
}
