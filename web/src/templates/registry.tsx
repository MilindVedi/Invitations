import { createElement, type ComponentType, type ReactElement } from "react";
import type { PublicSite } from "@/lib/api/types";
import { PlaceholderTemplate } from "./placeholder";
import { royalDemoSite } from "./royal-engagement/demo";
import { RoyalEngagement } from "./royal-engagement";

export type ViewableSite = Extract<PublicSite, { state: "ACTIVE" | "TRIAL" }>;
export type TemplateComponent = ComponentType<{ site: ViewableSite; preview?: boolean }>;

interface TemplateEntry {
  component: TemplateComponent;
  /** Sample data for /templates/<key>/preview — the "see it before you choose it" page. */
  demo?: () => ViewableSite;
}

/**
 * templateKey (backend `templates.key`) → design. Keys without an entry render
 * the placeholder until their design exists.
 */
const TEMPLATES: Record<string, TemplateEntry> = {
  "engagement-royal": { component: RoyalEngagement, demo: royalDemoSite },
};

export function renderTemplate(site: ViewableSite, options: { preview?: boolean } = {}): ReactElement {
  return createElement(TEMPLATES[site.templateKey]?.component ?? PlaceholderTemplate, { site, preview: options.preview });
}

export function demoSiteFor(templateKey: string): ViewableSite | null {
  return TEMPLATES[templateKey]?.demo?.() ?? null;
}
