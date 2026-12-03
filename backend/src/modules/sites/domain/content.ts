import { z } from 'zod';

/**
 * The content of an invitation — what the owner fills in and every template
 * renders. One shared model for every occasion and template, so switching
 * templates never loses what was typed, and the editor is one form whose
 * sections each template chooses to show or not.
 *
 * Versioned (`schemaVersion`) so the model can grow: a v2 adds a parser and a
 * v1→v2 upgrade here, and stored v1 content keeps loading.
 *
 * Two rules enforced here are security, not tidiness:
 * - every link is `https:` (or `http:`) — a `javascript:` URL in an href on a
 *   public page would be stored XSS on our domain;
 * - media are referenced by id, never by URL, and the service checks each id
 *   belongs to the same site, so content cannot point at someone else's file.
 */

export const SECTION_KEYS = [
  'hero',
  'hosts',
  'message',
  'countdown',
  'events',
  'story',
  'gallery',
  'rsvp',
  'contacts',
  'compliments',
] as const;
export type SectionKey = (typeof SECTION_KEYS)[number];

const text = (max: number) => z.string().trim().max(max);
const mediaId = z.string().uuid();
const webUrl = z
  .string()
  .trim()
  .max(2000)
  .url()
  .refine((value) => /^https?:\/\//i.test(value), 'must be an http(s) link');
const phone = z
  .string()
  .trim()
  .max(32)
  .regex(/^[+\d][\d\s()-]{5,}$/, 'must be a phone number');

const eventSchema = z
  .object({
    /** Client-generated stable key for list editing. */
    id: text(40).min(1),
    name: text(120).min(1),
    /** ISO 8601 with an offset, e.g. 2026-12-20T18:30:00+05:30. */
    startsAt: z.string().datetime({ offset: true }),
    endsAt: z.string().datetime({ offset: true }).optional(),
    venueName: text(200).optional(),
    address: text(500).optional(),
    mapUrl: webUrl.optional(),
    dressCode: text(200).optional(),
    notes: text(1000).optional(),
  })
  .strict();

export const contentSchemaV1 = z
  .object({
    schemaVersion: z.literal(1),
    hero: z
      .object({
        /** The headline guests see first: "Milind & Priya". */
        title: text(120),
        /** "are getting engaged", "turns 30!" */
        subtitle: text(200).optional(),
        /**
         * The line many Indian invitations open with, above everything else —
         * "॥ श्री गणेशाय नमः ॥", "Bismillah", "With God's grace". Optional:
         * not every family wants one, so templates show it only when set.
         */
        invocation: text(120).optional(),
        /**
         * A figure the design can feature large — an age ("30"), years
         * together ("25"). Optional; templates fall back to a number in the title.
         */
        milestone: text(24).optional(),
        coverMediaId: mediaId.nullable().optional(),
      })
      .strict(),
    hosts: z
      .array(
        z
          .object({
            name: text(80).min(1),
            /** "Bride", "Groom", "Birthday girl", "Parents of the bride"… */
            role: text(80).optional(),
            photoMediaId: mediaId.nullable().optional(),
          })
          .strict(),
      )
      .max(10)
      .default([]),
    message: text(3000).optional(),
    events: z.array(eventSchema).max(10).default([]),
    story: z
      .array(
        z
          .object({
            title: text(120).min(1),
            date: text(60).optional(),
            text: text(1500).optional(),
            mediaId: mediaId.nullable().optional(),
          })
          .strict(),
      )
      .max(20)
      .default([]),
    gallery: z.array(mediaId).max(100).default([]),
    rsvp: z
      .object({
        enabled: z.boolean().default(false),
        /** YYYY-MM-DD, end of that day in India. */
        deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
        note: text(500).optional(),
      })
      .strict()
      .default({ enabled: false }),
    contacts: z
      .array(z.object({ name: text(80).min(1), phone, label: text(80).optional() }).strict())
      .max(5)
      .default([]),
    /**
     * "With best compliments from" — the families and relatives who send their
     * good wishes, listed near the end of many Indian invitations. The heading
     * is editable ("Swagatotsuk", "Darshanabhilashi"…); empty means hidden.
     */
    compliments: z
      .object({
        title: text(80).optional(),
        names: z.array(text(120).min(1)).max(40).default([]),
      })
      .strict()
      .default({ names: [] }),
    theme: z
      .object({
        /** A palette the template defines, e.g. "rose", "emerald". Unknown values fall back. */
        palette: text(40).optional(),
        font: text(40).optional(),
      })
      .strict()
      .default({}),
    /** Sections the owner switched off, whatever the template supports. */
    hiddenSections: z.array(z.enum(SECTION_KEYS)).default([]),
  })
  .strict();

export type InvitationContent = z.infer<typeof contentSchemaV1>;

export type ContentParseResult =
  | { ok: true; content: InvitationContent }
  | { ok: false; issues: string[] };

/**
 * Fields that existed briefly and were withdrawn, dropped before validation so
 * content saved while they existed still loads under the strict schema:
 * - `hero.patternMediaId` — a photo inside Phulkari's embroidered panel, live
 *   for about an hour on 2026-11-30 and removed at the owner's request.
 */
function withoutRetiredFields(raw: unknown): unknown {
  if (!raw || typeof raw !== 'object') return raw;
  const hero = (raw as { hero?: unknown }).hero;
  if (!hero || typeof hero !== 'object' || !('patternMediaId' in hero)) return raw;
  const { patternMediaId: _retired, ...rest } = hero as Record<string, unknown>;
  return { ...(raw as Record<string, unknown>), hero: rest };
}

/** Validates and normalises content. Used for every save and for the seed's template defaults. */
export function parseContent(raw: unknown): ContentParseResult {
  const result = contentSchemaV1.safeParse(withoutRetiredFields(raw));
  if (result.success) return { ok: true, content: result.data };
  return {
    ok: false,
    issues: result.error.issues.slice(0, 20).map((issue) => `${issue.path.join('.') || 'content'}: ${issue.message}`),
  };
}

/**
 * What must be true before a site goes public, beyond being valid: a draft
 * may be half-filled, a published invitation may not.
 */
export function publishProblems(content: InvitationContent): string[] {
  const problems: string[] = [];
  if (!content.hero.title) problems.push('Add a headline (for example, the hosts’ names).');
  if (content.events.length === 0) problems.push('Add at least one event with a date and time.');
  return problems;
}

/** Every media id the content refers to, de-duplicated. */
export function referencedMediaIds(content: InvitationContent): string[] {
  const ids = new Set<string>();
  const add = (id: string | null | undefined) => {
    if (id) ids.add(id);
  };
  add(content.hero.coverMediaId);
  content.hosts.forEach((host) => add(host.photoMediaId));
  content.story.forEach((item) => add(item.mediaId));
  content.gallery.forEach(add);
  return [...ids];
}

/** The earliest event start — the site's "event date" for sorting. */
export function primaryEventDate(content: InvitationContent): Date | null {
  const times = content.events.map((event) => Date.parse(event.startsAt)).filter(Number.isFinite);
  return times.length ? new Date(Math.min(...times)) : null;
}

/** Whether RSVPs are open for this content at `now`. The deadline is the end of that day in India. */
export function rsvpOpen(content: InvitationContent, now: Date = new Date()): boolean {
  if (!content.rsvp.enabled || content.hiddenSections.includes('rsvp')) return false;
  if (!content.rsvp.deadline) return true;
  return now.getTime() <= Date.parse(`${content.rsvp.deadline}T23:59:59+05:30`);
}
