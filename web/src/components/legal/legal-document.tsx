import Link from "next/link";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { BUSINESS } from "@/lib/business";
import { LEGAL_PAGE_PATH, legalDate, legalSlug, type LegalDocument, type LegalType } from "@/lib/legal";
import { studioFonts } from "@/studio/fonts";
import { LegalSections } from "./legal-text";
import "@/studio/studio.css";

/**
 * The frame every policy page sits in: the studio's night room, the title on
 * it, and the text on one ivory card — long reading wants dark ink on a light
 * page.
 */
export function LegalPage({ title, meta, children }: { title: string; meta?: ReactNode; children: ReactNode }) {
  return (
    <div className={`st-root ${studioFonts} relative flex flex-col overflow-hidden`}>
      <div className="st-lamp -top-[38rem] left-1/2 -translate-x-1/2" aria-hidden="true" />
      <header className="relative mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-8">
        <Link href="/" className="st-display text-[1.35rem]">
          WelcomeMe
        </Link>
        <Link href="/create" className="st-ghost text-sm">
          Create an invitation
        </Link>
      </header>
      <main className="relative mx-auto w-full max-w-3xl flex-1 px-4 pt-8 pb-16 sm:px-8 sm:pt-14">
        <h1 className="st-display text-balance text-[clamp(2rem,6vw,3rem)]">{title}</h1>
        {meta ? <p className="st-mist mt-3 text-sm">{meta}</p> : null}
        <div className="mt-8 flex flex-col gap-8">{children}</div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function LegalCard({ children }: { children: ReactNode }) {
  return <div className="st-card px-5 py-7 sm:px-10 sm:py-10">{children}</div>;
}

/**
 * One version of a legal document as published on the backend or — when it
 * could not be fetched — the page shell with a calm note and the support
 * address. Never a hardcoded copy: that would be a policy nobody published.
 */
export function LegalDocumentView({
  document,
  type,
  fallbackTitle,
  notice,
  before,
}: {
  document: LegalDocument | null;
  type: LegalType;
  fallbackTitle: string;
  /** Shown above the text, e.g. on an archived version. */
  notice?: ReactNode;
  /** Shown above the document card (the contact details on /contact). */
  before?: ReactNode;
}) {
  if (!document) {
    return (
      <LegalPage title={fallbackTitle}>
        {before}
        <LegalCard>
          <LegalUnavailable />
        </LegalCard>
      </LegalPage>
    );
  }

  return (
    <LegalPage title={document.title} meta={`Version ${document.version} · Effective ${legalDate(document.effectiveAt)}`}>
      {notice ? <p className="st-panel px-5 py-3 text-sm">{notice}</p> : null}
      {before}
      <LegalCard>
        <LegalSections sections={document.sections} />
      </LegalCard>
      <p className="text-sm">
        <Link href={`/legal/${legalSlug(type)}/versions`} className="st-quiet st-quiet-night">
          Version history
        </Link>
        {notice ? (
          <>
            {" · "}
            <Link href={LEGAL_PAGE_PATH[type]} className="st-quiet st-quiet-night">
              Current version
            </Link>
          </>
        ) : null}
      </p>
    </LegalPage>
  );
}

export function LegalUnavailable() {
  return (
    <div className="flex flex-col gap-2 text-(--st-ink)">
      <p className="st-display text-xl">This page couldn’t be loaded just now.</p>
      <p className="st-muted">
        Please try again in a minute. If you need it right away, write to{" "}
        <a href={`mailto:${BUSINESS.email}`} className="font-semibold text-(--st-marigold-ink) underline underline-offset-[0.2em]">
          {BUSINESS.email}
        </a>{" "}
        and we’ll send it to you.
      </p>
    </div>
  );
}
