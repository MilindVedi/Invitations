import type { Occasion, PublicSite } from "@/lib/api/types";

/** A site a guest can see — what every template renders. */
export type ViewableSite = Extract<PublicSite, { state: "ACTIVE" | "TRIAL" }>;

export interface TemplateProps {
  site: ViewableSite;
  /**
   * Template previews and the editor's live preview: RSVPs are simulated and
   * nothing is sent. The design itself must look exactly the same.
   */
  preview?: boolean;
  /**
   * Start with the invitation already open — no opening gate or intro
   * animation, page in its final state, nothing inert or scroll-locked. The
   * editor's live preview uses it while the owner edits details. A template's
   * intro button carries data-wm-open.
   */
  skipIntro?: boolean;
}

export type SectionKey = "hero" | "hosts" | "message" | "countdown" | "events" | "story" | "gallery" | "rsvp" | "contacts" | "compliments";

export const ALL_SECTIONS: SectionKey[] = ["hero", "hosts", "message", "countdown", "events", "story", "gallery", "rsvp", "contacts", "compliments"];

export interface PaletteOption {
  /** Stored in content.theme.palette. */
  key: string;
  /** What the owner sees in the editor: "Burgundy & gold". */
  label: string;
  /** Three to four colours that show the palette at a glance (editor swatches). */
  swatch: string[];
}

/**
 * Everything the app needs to know about a template without loading its
 * component: the template picker, the editor's palette choice and the
 * backend catalogue entry are all built from this.
 */
export interface TemplateMeta {
  /** Backend templates.key, e.g. "birthday-neon". */
  key: string;
  occasion: Occasion;
  /** Short and evocative: "Jharokha", "Neon Night". */
  name: string;
  /** One sentence for the picker card: what it looks like and what it does. */
  description: string;
  /** Sections the design renders (backend templates.sections). */
  sections: SectionKey[];
  palettes: PaletteOption[];
  /** Picker order within the occasion; lower comes first. */
  sortOrder: number;
  /** Optional abilities the editor offers only for this template. */
  features?: TemplateFeatures;
}

export interface TemplateFeatures {
  /** Draws content.hero.patternMediaId inside the design (KitModel.patternPhoto). */
  patternPhoto?: boolean;
}
