import type { InvitationContent } from "@/lib/api/types";
import { TIME_ZONE } from "./format";
import type { TemplateMeta, ViewableSite } from "./types";

/**
 * Building a template's sample site for /templates/<key>/preview and the
 * template picker. Same shape a real site gets from the API, so the preview
 * exercises exactly what a guest sees.
 *
 * Photos: the shared stand-in library in public/demo/photos (credits in
 * CREDITS.md). Reference them by file name: demoPhoto("couple-bench").
 */
export const demoPhoto = (name: string) => `/demo/photos/${name}.webp`;

/** An ISO time `days` from today in India, e.g. inDays(45, "18:30") — so sample dates never fall in the past. */
export function inDays(days: number, time: string): string {
  const day = new Date(Date.now() + days * 86_400_000).toLocaleDateString("en-CA", { timeZone: TIME_ZONE });
  return `${day}T${time}:00+05:30`;
}

/** The YYYY-MM-DD part of inDays — for rsvp.deadline. */
export const dayIn = (days: number) => inDays(days, "12:00").slice(0, 10);

/**
 * `media` maps the ids used in `content` (any string, e.g. "cover", "g1") to
 * photo URLs — demoPhoto(...) for the shared library.
 */
export function demoSite(meta: TemplateMeta, content: InvitationContent, media: Record<string, string>): ViewableSite {
  const hidden = new Set(content.hiddenSections);
  return {
    state: "ACTIVE",
    slug: "preview",
    occasion: meta.occasion,
    templateKey: meta.key,
    sections: meta.sections.filter((s) => !hidden.has(s)),
    rsvpOpen: content.rsvp.enabled && !hidden.has("rsvp"),
    trialEndsAt: null,
    media,
    content,
  };
}
