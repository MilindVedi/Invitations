import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LivePreview } from "@/studio/live/live-preview";
import { demoSiteFor } from "@/templates/registry";

/**
 * The editor's live preview: loaded in an iframe, it renders the template with
 * whatever content the editor posts to it (see studio/live). `?wait=1` shows
 * nothing until the editor's first message, so the sample never flashes up
 * before the owner's own details.
 */
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Live preview", robots: { index: false, follow: false } };

type Props = { params: Promise<{ key: string }>; searchParams: Promise<{ wait?: string }> };

export default async function LivePreviewPage({ params, searchParams }: Props) {
  const [{ key }, { wait }] = await Promise.all([params, searchParams]);
  const site = demoSiteFor(key);
  if (!site) notFound();
  return <LivePreview initial={site} waitForParent={wait === "1"} />;
}
