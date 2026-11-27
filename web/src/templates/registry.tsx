import { createElement, type ComponentType, type ReactElement } from "react";
import type { PublicSite } from "@/lib/api/types";
import { PlaceholderTemplate } from "./placeholder";

export type ViewableSite = Extract<PublicSite, { state: "ACTIVE" | "TRIAL" }>;
export type TemplateComponent = ComponentType<{ site: ViewableSite }>;

/**
 * templateKey (backend `templates.key`) → design. Each real design is a
 * component in this folder registered here; until the designs arrive, every
 * key renders the placeholder.
 *
 *   'engagement-classic': EngagementClassic,
 *   'wedding-classic':    WeddingClassic,
 *   'birthday-classic':   BirthdayClassic,
 */
const TEMPLATES: Record<string, TemplateComponent> = {};

export function renderTemplate(site: ViewableSite): ReactElement {
  return createElement(TEMPLATES[site.templateKey] ?? PlaceholderTemplate, { site });
}
