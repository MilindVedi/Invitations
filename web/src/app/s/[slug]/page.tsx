import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LockedNotice } from "@/components/site/locked-notice";
import { VisitBeacon } from "@/components/site/visit-beacon";
import type { PublicSite } from "@/lib/api/types";
import { backendGet } from "@/lib/server/backend";
import { renderTemplate } from "@/templates/registry";

/**
 * Every published invitation. Reached as `<slug>.welcomeme.com` (rewritten
 * here by src/proxy.ts) or directly as `/s/<slug>`. Server-rendered so the
 * WhatsApp/Facebook link preview gets real Open Graph tags.
 */
type Props = { params: Promise<{ slug: string }> };

async function load(slug: string): Promise<PublicSite> {
  const result = await backendGet<PublicSite>(`/public/sites/${encodeURIComponent(slug)}`);
  if (!result.ok) notFound();
  return result.data;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const result = await backendGet<PublicSite>(`/public/sites/${encodeURIComponent(slug)}`);
  if (!result.ok) return { title: "Invitation not found", robots: { index: false } };

  const site = result.data;
  const title = site.state === "LOCKED" ? site.title : site.content.hero.title;
  const description =
    site.state === "LOCKED" ? "You're invited!" : site.content.hero.subtitle || site.content.message?.slice(0, 160) || "You're invited!";
  const cover =
    site.state !== "LOCKED" && site.content.hero.coverMediaId ? site.media[site.content.hero.coverMediaId] : undefined;

  return {
    title,
    description,
    // Personal invitations, not content for search engines.
    robots: { index: false, follow: false },
    openGraph: { title, description, type: "website", ...(cover ? { images: [cover] } : {}) },
  };
}

export default async function PublishedSitePage({ params }: Props) {
  const { slug } = await params;
  const site = await load(slug);

  if (site.state === "LOCKED") {
    return (
      <>
        <LockedNotice title={site.title} />
        <VisitBeacon slug={site.slug} />
      </>
    );
  }

  return (
    <>
      {renderTemplate(site)}
      <VisitBeacon slug={site.slug} />
    </>
  );
}
