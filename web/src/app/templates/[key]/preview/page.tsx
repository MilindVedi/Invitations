import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoSiteFor, renderTemplate } from "@/templates/registry";

/**
 * A template with its sample content — what an owner sees before choosing it.
 * Same component and data shape as a published site; RSVPs are simulated.
 * Rendered per request so the sample dates (and countdown) stay in the future.
 */
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ key: string }>; searchParams: Promise<{ still?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { key } = await params;
  const site = demoSiteFor(key);
  return {
    title: site ? `${site.content.hero.title} — template preview` : "Template not found",
    robots: { index: false, follow: false },
  };
}

export default async function TemplatePreviewPage({ params, searchParams }: Props) {
  const [{ key }, { still }] = await Promise.all([params, searchParams]);
  const site = demoSiteFor(key);
  if (!site) notFound();
  // ?still=1 (the template picker's small previews): already open, so each card shows the design rather than its opening.
  return renderTemplate(site, { preview: true, skipIntro: still === "1" });
}
