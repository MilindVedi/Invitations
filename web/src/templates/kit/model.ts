import type { Occasion } from "@/lib/api/types";
import {
  dateParts,
  directionsUrl,
  formatDate,
  formatDay,
  formatShortDay,
  formatTime,
  googleCalendarUrl,
  initialOf,
  phoneLinks,
  splitPair,
  type DateParts,
} from "./format";
import type { SectionKey, ViewableSite } from "./types";

/**
 * A site's content turned into what a design draws. Every template reads the
 * same structured data (backend content.ts), so one owner's typing works in
 * any template; this does the shared interpretation once — who the couple
 * or the guest of honour is, India-time labels, map and calendar links — and
 * templates add their own on top if they need more.
 *
 * Everything optional really is optional: a design must look finished with
 * no photos, no story, one event, no contacts, or RSVP switched off.
 */

export interface KitEvent {
  id: string;
  name: string;
  startsAt: string;
  endsAt?: string;
  /** Date pieces in India time. */
  date: DateParts;
  /** "Sunday, 25 January 2027" */
  dayLabel: string;
  /** "Sun, 25 Jan" */
  shortDayLabel: string;
  /** "5:00 pm" or "5:00 pm – 7:30 pm" */
  timeLabel: string;
  venueName?: string;
  address?: string;
  dressCode?: string;
  notes?: string;
  /** The owner's map link, or a Maps search for the venue. */
  directionsUrl?: string;
  /** Add-to-Google-Calendar link. */
  calendarUrl: string;
}

export interface KitPerson {
  name: string;
  role?: string;
  photo?: string;
}

export interface KitModel {
  slug: string;
  occasion: Occasion;
  /** Whether a section is on: supported by the template and not hidden by the owner. */
  show: (section: SectionKey) => boolean;
  /** "॥ श्री गणेशाय नमः ॥" — shown only when the owner set one. */
  invocation?: string;
  title: string;
  subtitle?: string;
  /**
   * A figure to feature large — an age, years married. hero.milestone when
   * set, otherwise the first number in the title ("Aarav turns 5!" → "5").
   */
  milestone?: string;
  /**
   * The two people at the centre when there are two (couple, parents-to-be):
   * from hosts whose role says bride/groom/partner…, else from a title such
   * as "Aditya & Meera". Null for one guest of honour or a family.
   */
  pair: [string, string] | null;
  /** The guest(s) of honour: the pair, or the title's first name for a birthday. */
  honorees: string[];
  /** "A" or "A & M" — for seals, monograms and favicons. */
  initials: string[];
  cover?: string;
  /**
   * hero.patternMediaId resolved — a photo set into the design itself (Phulkari:
   * inside the bagh). Only templates with meta.features.patternPhoto draw it.
   */
  patternPhoto?: string;
  message?: string;
  /** Every host, in the owner's order, with photos resolved. */
  hosts: KitPerson[];
  /** Hosts who are not the pair — usually the families. */
  family: KitPerson[];
  /** Sorted by start time. */
  events: KitEvent[];
  /** "25 January 2027" for the first event. */
  dateLine?: string;
  /** Venue of the first event. */
  placeLine?: string;
  /** The next event not yet started (or the last one, once all have). */
  countdown?: { target: string; label: string };
  story: { title: string; date?: string; text?: string; photo?: string }[];
  gallery: string[];
  rsvp: { enabled: boolean; open: boolean; deadlineLabel?: string; note?: string };
  contacts: { name: string; label?: string; phone: string; tel: string; whatsapp?: string }[];
  /** "With best compliments from" — heading (defaulted) and the names under it; empty names means don’t show it. */
  compliments: { title: string; names: string[] };
  /** content.theme.palette as the owner chose it; templates fall back to their default. */
  palette?: string;
}

export const DEFAULT_COMPLIMENTS_TITLE = "With best compliments from";

const PAIR_ROLE = /\b(bride|groom|fianc[eé]e?|partner|husband|wife|mom|mum|mother|dad|father)(-| )?to-be\b|\b(bride|groom|fianc[eé]e?|partner|husband|wife)\b/i;
const NOT_PAIR = /parent|family|grand|uncle|aunt|brother|sister|of the|[’']s/i;

export function toKitModel(site: ViewableSite, now: Date = new Date()): KitModel {
  const { content, media } = site;
  const photo = (id?: string | null) => (id ? media[id] : undefined);
  const show = (section: SectionKey) => site.sections.includes(section);

  const hosts = content.hosts.map<KitPerson>((h) => ({ name: h.name, role: h.role, photo: photo(h.photoMediaId) }));
  const pairHosts = hosts.filter((h) => h.role && PAIR_ROLE.test(h.role) && !NOT_PAIR.test(h.role));
  const pair: [string, string] | null =
    pairHosts.length >= 2 ? [pairHosts[0].name, pairHosts[1].name] : splitPair(content.hero.title);
  const family = hosts.filter((h) => !pairHosts.includes(h));

  const titleName = content.hero.title.split(/\s+(?:turns|is)\b|[’']s\b|[!,:]/i)[0]?.trim();
  const honorees = pair ? [...pair] : titleName ? [titleName] : [];

  const events = [...content.events]
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))
    .map<KitEvent>((event) => {
      const start = new Date(event.startsAt);
      return {
        id: event.id,
        name: event.name,
        startsAt: event.startsAt,
        endsAt: event.endsAt,
        date: dateParts(start),
        dayLabel: formatDay(start),
        shortDayLabel: formatShortDay(start),
        timeLabel: event.endsAt ? `${formatTime(start)} – ${formatTime(new Date(event.endsAt))}` : formatTime(start),
        venueName: event.venueName,
        address: event.address,
        dressCode: event.dressCode,
        notes: event.notes,
        directionsUrl: directionsUrl(event),
        calendarUrl: googleCalendarUrl(event, content.hero.title),
      };
    });

  const first = events[0];
  const upcoming = events.find((e) => Date.parse(e.startsAt) > now.getTime()) ?? events[events.length - 1];
  const milestone = content.hero.milestone?.trim() || content.hero.title.match(/\d+/)?.[0];

  return {
    slug: site.slug,
    occasion: site.occasion,
    show,
    invocation: content.hero.invocation?.trim() || undefined,
    title: content.hero.title,
    subtitle: content.hero.subtitle?.trim() || undefined,
    milestone: milestone || undefined,
    pair,
    honorees,
    initials: pair ? [initialOf(pair[0]), initialOf(pair[1])] : honorees[0] ? [initialOf(honorees[0])] : [],
    cover: photo(content.hero.coverMediaId),
    patternPhoto: photo(content.hero.patternMediaId),
    message: content.message?.trim() || undefined,
    hosts,
    family,
    events,
    dateLine: first ? formatDate(new Date(first.startsAt)) : undefined,
    placeLine: first?.venueName,
    countdown: upcoming ? { target: upcoming.startsAt, label: upcoming.name } : undefined,
    story: content.story.map((item) => ({ title: item.title, date: item.date, text: item.text, photo: photo(item.mediaId) })),
    gallery: content.gallery.map((id) => media[id]).filter((url): url is string => Boolean(url)),
    rsvp: {
      enabled: content.rsvp.enabled,
      open: site.rsvpOpen,
      deadlineLabel: content.rsvp.deadline ? formatDate(new Date(`${content.rsvp.deadline}T12:00:00+05:30`)) : undefined,
      note: content.rsvp.note?.trim() || undefined,
    },
    contacts: content.contacts.map((c) => ({ name: c.name, label: c.label, phone: c.phone, ...phoneLinks(c.phone) })),
    compliments: {
      title: content.compliments?.title?.trim() || DEFAULT_COMPLIMENTS_TITLE,
      names: (content.compliments?.names ?? []).map((n) => n.trim()).filter(Boolean),
    },
    palette: content.theme.palette,
  };
}
