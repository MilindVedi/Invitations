import type { InvitationEvent } from "@/lib/api/types";
import { DEFAULT_COMPLIMENTS_TITLE } from "../kit/model";
import type { ViewableSite } from "../kit/types";
import { TIME_ZONE } from "./config";

/**
 * Turns a site's structured content into exactly what the Jharokha template
 * draws. Every owner-editable thing flows through here, so the components stay
 * presentational and the template works for any couple's data.
 */

export interface RoyalEvent {
  id: string;
  name: string;
  startsAt: string;
  dayLabel: string;
  timeLabel: string;
  venueName?: string;
  address?: string;
  mapUrl?: string;
  dressCode?: string;
  notes?: string;
  calendarUrl: string;
}

export interface RoyalModel {
  slug: string;
  show: (section: string) => boolean;
  invocation?: string;
  /** The couple's names when the content names two people; otherwise the title is used whole. */
  couple: [string, string] | null;
  title: string;
  initials: [string, string] | null;
  subtitle?: string;
  cover?: string;
  dateLine?: string;
  placeLine?: string;
  message?: string;
  families: { role?: string; name: string }[];
  countdown?: { target: string; label: string };
  story: { title: string; date?: string; text?: string; photo?: string }[];
  events: RoyalEvent[];
  gallery: string[];
  rsvp: { enabled: boolean; open: boolean; deadlineLabel?: string; note?: string };
  contacts: { name: string; label?: string; phone: string; tel: string; whatsapp?: string }[];
  /** "With best compliments from" — heading (defaulted) and the names under it. */
  compliments: { title: string; names: string[] };
}

/** Hosts whose role names one of the two people getting engaged (not their parents). */
const COUPLE_ROLE = /\b(bride|groom|fianc[eé]e?|partner)\b|to-be/i;
const FAMILY_ROLE = /parent|family|grand|mother|father|uncle|aunt/i;

function initialOf(name: string): string {
  return (Array.from(name.trim())[0] ?? "").toLocaleUpperCase("en-IN");
}

function splitTitle(title: string): [string, string] | null {
  const parts = title.split(/\s+(?:&|and|weds|\+)\s+/i).map((part) => part.trim()).filter(Boolean);
  return parts.length === 2 ? [parts[0], parts[1]] : null;
}

const dayParts = new Intl.DateTimeFormat("en-IN", {
  timeZone: TIME_ZONE,
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});
const timeFormat = new Intl.DateTimeFormat("en-IN", {
  timeZone: TIME_ZONE,
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});
const shortDate = new Intl.DateTimeFormat("en-IN", { timeZone: TIME_ZONE, day: "numeric", month: "long", year: "numeric" });

/** "Sunday, 25 January 2027" — assembled from parts so the punctuation is ours, not the locale's. */
export function formatDay(date: Date): string {
  const part = (type: string) => dayParts.formatToParts(date).find((p) => p.type === type)?.value ?? "";
  return `${part("weekday")}, ${part("day")} ${part("month")} ${part("year")}`;
}

export function formatTime(date: Date): string {
  return timeFormat.format(date).replace(/\s?(am|pm)$/i, (m) => ` ${m.trim().toLowerCase()}`);
}

function googleCalendarUrl(event: InvitationEvent, title: string): string {
  const start = new Date(event.startsAt);
  const end = event.endsAt ? new Date(event.endsAt) : new Date(start.getTime() + 3 * 3_600_000);
  const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `${event.name} — ${title}`,
    dates: `${stamp(start)}/${stamp(end)}`,
    location: [event.venueName, event.address].filter(Boolean).join(", "),
    details: event.notes ?? "",
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/** Digits for tel: and wa.me. A bare 10-digit number is taken as Indian (+91). */
function phoneLinks(phone: string): { tel: string; whatsapp?: string } {
  const digits = phone.replace(/[^\d+]/g, "");
  const bare = digits.replace(/^\+/, "");
  const international = digits.startsWith("+") ? bare : bare.length === 10 ? `91${bare}` : bare;
  return {
    tel: `tel:${digits.startsWith("+") ? digits : `+${international}`}`,
    whatsapp: international.length >= 11 ? `https://wa.me/${international}` : undefined,
  };
}

function untilLabel(name: string): string {
  return /^the\s/i.test(name) ? name.replace(/^the\s/i, "") : name;
}

export function toRoyalModel(site: ViewableSite, now: Date = new Date()): RoyalModel {
  const { content, media } = site;
  const show = (section: string) => site.sections.includes(section);
  const photo = (id?: string | null) => (id ? media[id] : undefined);

  const coupleHosts = content.hosts.filter((h) => h.role && COUPLE_ROLE.test(h.role) && !FAMILY_ROLE.test(h.role));
  const couple: [string, string] | null =
    coupleHosts.length >= 2 ? [coupleHosts[0].name, coupleHosts[1].name] : splitTitle(content.hero.title);
  const families = content.hosts.filter((h) => !coupleHosts.includes(h));

  const events = [...content.events]
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))
    .map<RoyalEvent>((event) => {
      const start = new Date(event.startsAt);
      return {
        id: event.id,
        name: event.name,
        startsAt: event.startsAt,
        dayLabel: formatDay(start),
        timeLabel: event.endsAt ? `${formatTime(start)} – ${formatTime(new Date(event.endsAt))}` : formatTime(start),
        venueName: event.venueName,
        address: event.address,
        mapUrl: event.mapUrl,
        dressCode: event.dressCode,
        notes: event.notes,
        calendarUrl: googleCalendarUrl(event, content.hero.title),
      };
    });

  const first = events[0];
  const upcoming = events.find((e) => Date.parse(e.startsAt) > now.getTime()) ?? events[events.length - 1];

  return {
    slug: site.slug,
    show,
    invocation: content.hero.invocation?.trim() || undefined,
    couple,
    title: content.hero.title,
    initials: couple ? [initialOf(couple[0]), initialOf(couple[1])] : null,
    subtitle: content.hero.subtitle,
    cover: photo(content.hero.coverMediaId),
    dateLine: first?.dayLabel,
    placeLine: first?.venueName,
    message: content.message,
    families,
    countdown: upcoming ? { target: upcoming.startsAt, label: untilLabel(upcoming.name) } : undefined,
    story: content.story.map((item) => ({ title: item.title, date: item.date, text: item.text, photo: photo(item.mediaId) })),
    events,
    gallery: content.gallery.map((id) => media[id]).filter((url): url is string => Boolean(url)),
    rsvp: {
      enabled: content.rsvp.enabled,
      open: site.rsvpOpen,
      deadlineLabel: content.rsvp.deadline ? shortDate.format(new Date(`${content.rsvp.deadline}T12:00:00+05:30`)) : undefined,
      note: content.rsvp.note,
    },
    contacts: content.contacts.map((c) => ({ name: c.name, label: c.label, phone: c.phone, ...phoneLinks(c.phone) })),
    compliments: {
      title: content.compliments?.title?.trim() || DEFAULT_COMPLIMENTS_TITLE,
      names: (content.compliments?.names ?? []).map((n) => n.trim()).filter(Boolean),
    },
  };
}
