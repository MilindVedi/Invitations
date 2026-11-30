import type { InvitationContent, Occasion } from "@/lib/api/types";
import { catalogEntry } from "@/templates/catalog";
import type { ViewableSite } from "@/templates/kit/types";
import { headlineFor, occasionInfo, type OccasionInfo } from "./occasions";
import { isValidIso } from "./time";

/**
 * The invitation being made in /create, before it belongs to an account.
 * `content` holds only what the owner gave us — never sample text — so what
 * gets saved is theirs. The preview fills the gaps with the template's sample
 * (see previewSite), so the design looks complete from the first keystroke.
 */
export interface StudioDraft {
  v: 1;
  occasion: Occasion;
  templateKey: string;
  /** The first question's answers; the headline and hosts are built from them. */
  names: [string, string];
  milestone: string;
  content: InvitationContent;
  updatedAt: number;
}

const DRAFT_KEY = "welcomeme.studio.draft";

export function emptyContent(info: OccasionInfo, palette?: string): InvitationContent {
  return {
    schemaVersion: 1,
    hero: { title: "", subtitle: info.subtitle, coverMediaId: null },
    hosts: [],
    message: info.message,
    events: [],
    story: [],
    gallery: [],
    rsvp: { enabled: false },
    contacts: [],
    compliments: { names: [] },
    theme: palette ? { palette } : {},
    hiddenSections: [],
  };
}

export function newDraft(occasion: Occasion, templateKey: string): StudioDraft {
  const info = occasionInfo(occasion)!;
  const palette = catalogEntry(templateKey)?.meta.palettes[0]?.key;
  return { v: 1, occasion, templateKey, names: ["", ""], milestone: "", content: emptyContent(info, palette), updatedAt: Date.now() };
}

/** Writes the people answers into the content: headline, milestone and the two named hosts. */
export function applyPeople(draft: StudioDraft, names: [string, string], milestone: string): StudioDraft {
  const info = occasionInfo(draft.occasion)!;
  const content = structuredClone(draft.content);
  content.hero.title = headlineFor(info, names, milestone);
  content.hero.milestone = info.milestone && milestone.trim() ? milestone.trim() : undefined;
  if (info.people === "pair" && info.roles) {
    const roles = info.roles;
    const others = content.hosts.filter((h) => h.role !== roles[0] && h.role !== roles[1]);
    const pair = names
      .map((name, i) => ({ name: name.trim(), role: roles[i] }))
      .filter((host) => host.name.length > 0);
    content.hosts = [...pair, ...others];
  }
  return { ...draft, names, milestone, content, updatedAt: Date.now() };
}

/** Removes what the API would reject from half-finished input (an event with no time yet, blank rows). */
export function cleanContent(content: InvitationContent): InvitationContent {
  return {
    ...content,
    hero: { ...content.hero, title: content.hero.title.trim() },
    hosts: content.hosts.filter((h) => h.name.trim()),
    events: content.events
      .filter((e) => e.name.trim() && isValidIso(e.startsAt))
      .map((e) => (e.endsAt && !isValidIso(e.endsAt) ? { ...e, endsAt: undefined } : e)),
    story: content.story.filter((s) => s.title.trim()),
    contacts: content.contacts.filter((c) => c.name.trim() && c.phone.trim()),
    compliments: {
      title: content.compliments?.title?.trim() || undefined,
      names: (content.compliments?.names ?? []).map((n) => n.trim()).filter(Boolean),
    },
  };
}

export interface PreviewResult {
  site: ViewableSite;
  /** Sections currently showing the template's sample because the owner has not filled them yet. */
  samples: string[];
}

/**
 * The site the preview iframe renders. With `withSamples`, empty parts are
 * filled from the template's sample site and listed in `samples`; the editor
 * for a saved site passes false and shows exactly what guests will see.
 */
export function previewSite(input: {
  templateKey: string;
  occasion: Occasion;
  content: InvitationContent;
  media: Record<string, string>;
  slug?: string;
  withSamples: boolean;
}): PreviewResult {
  const entry = catalogEntry(input.templateKey);
  const sample = input.withSamples ? entry?.demo() : undefined;
  const own = cleanContent(input.content);
  const samples: string[] = [];

  let content = own;
  let media = input.media;
  if (sample) {
    const s = sample.content;
    const fill = <T,>(mine: T[], theirs: T[], name: string): T[] => {
      if (mine.length > 0 || theirs.length === 0) return mine;
      samples.push(name);
      return theirs;
    };
    content = {
      ...own,
      hero: {
        ...own.hero,
        title: own.hero.title || s.hero.title,
        subtitle: own.hero.subtitle ?? s.hero.subtitle,
        milestone: own.hero.milestone || (own.hero.title ? undefined : s.hero.milestone),
        coverMediaId: own.hero.coverMediaId ?? (s.hero.coverMediaId ? (samples.push("cover"), s.hero.coverMediaId) : null),
      },
      message: own.message ?? s.message,
      hosts: fill(own.hosts, s.hosts, "people"),
      events: fill(own.events, s.events, "events"),
      story: fill(own.story, s.story, "story"),
      gallery: fill(own.gallery, s.gallery, "gallery"),
    };
    if (!own.hero.title) samples.unshift("names");
    media = { ...sample.media, ...input.media };
  }

  const supported = entry?.meta.sections ?? ["hero", "hosts", "message", "countdown", "events", "story", "gallery", "rsvp", "contacts", "compliments"];
  const hidden = new Set(content.hiddenSections);
  const deadline = content.rsvp.deadline ? Date.parse(`${content.rsvp.deadline}T23:59:59+05:30`) : Infinity;

  return {
    samples,
    site: {
      state: "ACTIVE",
      slug: input.slug ?? "preview",
      occasion: input.occasion,
      templateKey: input.templateKey,
      sections: supported.filter((section) => !hidden.has(section)),
      content,
      media,
      rsvpOpen: content.rsvp.enabled && !hidden.has("rsvp") && Date.now() <= deadline,
      trialEndsAt: null,
    },
  };
}

/* ---------- persistence (this browser only) ---------- */

export function loadDraft(): StudioDraft | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const draft = JSON.parse(raw) as StudioDraft;
    return draft?.v === 1 && catalogEntry(draft.templateKey) ? draft : null;
  } catch {
    return null;
  }
}

export function saveDraft(draft: StudioDraft): void {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Private mode or full storage: the draft lives only in memory.
  }
}

export function clearDraft(): void {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // Nothing stored.
  }
}

/** Every local photo id the content refers to. */
export function localPhotoIds(content: InvitationContent): string[] {
  const ids = new Set<string>();
  const add = (id?: string | null) => {
    if (id?.startsWith("local-")) ids.add(id);
  };
  add(content.hero.coverMediaId);
  add(content.hero.patternMediaId);
  content.hosts.forEach((h) => add(h.photoMediaId));
  content.story.forEach((s) => add(s.mediaId));
  content.gallery.forEach(add);
  return [...ids];
}

/** Replaces local photo ids with uploaded media ids; drops any that failed to upload. */
export function swapPhotoIds(content: InvitationContent, map: Record<string, string>): InvitationContent {
  const swap = (id?: string | null) => (id?.startsWith("local-") ? (map[id] ?? null) : (id ?? null));
  return {
    ...content,
    hero: {
      ...content.hero,
      coverMediaId: swap(content.hero.coverMediaId),
      ...(content.hero.patternMediaId !== undefined ? { patternMediaId: swap(content.hero.patternMediaId) } : {}),
    },
    hosts: content.hosts.map((h) => ({ ...h, photoMediaId: swap(h.photoMediaId) })),
    story: content.story.map((s) => ({ ...s, mediaId: swap(s.mediaId) })),
    gallery: content.gallery.map((id) => swap(id)).filter((id): id is string => Boolean(id)),
  };
}

/** The draft with new content, stamped. */
export function withContent(draft: StudioDraft, content: InvitationContent): StudioDraft {
  return { ...draft, content, updatedAt: Date.now() };
}
