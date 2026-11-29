import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LegalCard, LegalPage, LegalUnavailable } from "@/components/legal/legal-document";
import { LEGAL_LABEL, LEGAL_PAGE_PATH, legalDate, legalSlug, legalTypeFromSlug } from "@/lib/legal";
import { getLegalVersions } from "@/lib/server/legal";

type Props = { params: Promise<{ type: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const type = legalTypeFromSlug((await params).type);
  return { title: type ? `${LEGAL_LABEL[type]}: version history — WelcomeMe` : "Version history — WelcomeMe" };
}

/** Per request, as the policy pages (see src/app/terms/page.tsx). */
export const dynamic = "force-dynamic";

/** Every published version of one document, newest first — each links to its full text. */
export default async function LegalVersionsPage({ params }: Props) {
  const type = legalTypeFromSlug((await params).type);
  if (!type) notFound();

  const versions = await getLegalVersions(legalSlug(type));
  return (
    <LegalPage title={versions?.[0]?.title ?? LEGAL_LABEL[type]} meta="Version history — every published version, newest first.">
      <LegalCard>
        {!versions ? (
          <LegalUnavailable />
        ) : versions.length === 0 ? (
          <p className="st-muted">Nothing has been published yet.</p>
        ) : (
          <ol className="flex flex-col divide-y divide-[#eadccb] text-(--st-ink)">
            {versions.map((version, index) => (
              <li key={version.version} className="py-4 first:pt-0 last:pb-0">
                <Link
                  href={index === 0 ? LEGAL_PAGE_PATH[type] : `/legal/${legalSlug(type)}/v/${encodeURIComponent(version.version)}`}
                  className="st-display text-lg text-(--st-marigold-ink) underline decoration-1 underline-offset-[0.2em]"
                >
                  Version {version.version}
                </Link>
                <span className="st-muted text-sm">
                  {" "}
                  · Effective {legalDate(version.effectiveAt)}
                  {index === 0 ? " · current" : ""}
                </span>
                {version.changeSummary ? <p className="st-muted mt-1">{version.changeSummary}</p> : null}
              </li>
            ))}
          </ol>
        )}
      </LegalCard>
      <p className="text-sm">
        <Link href={LEGAL_PAGE_PATH[type]} className="st-quiet st-quiet-night">
          Back to the current version
        </Link>
      </p>
    </LegalPage>
  );
}
