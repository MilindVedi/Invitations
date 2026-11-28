import type { InvitationEvent } from "@/lib/api/types";

/**
 * Dates, times and links every template shows. Events are stored with an
 * offset; guests are shown India time whatever their device is set to, so a
 * relative in Dubai sees the same "6:30 pm" as the printed card.
 */
export const TIME_ZONE = "Asia/Kolkata";

const dayParts = new Intl.DateTimeFormat("en-IN", {
  timeZone: TIME_ZONE,
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});
const shortParts = new Intl.DateTimeFormat("en-IN", { timeZone: TIME_ZONE, weekday: "short", month: "short" });
const timeFormat = new Intl.DateTimeFormat("en-IN", { timeZone: TIME_ZONE, hour: "numeric", minute: "2-digit", hour12: true });

export interface DateParts {
  weekday: string;
  weekdayShort: string;
  day: string;
  month: string;
  monthShort: string;
  monthNumber: string;
  year: string;
}

/** The pieces of a date in India time, for designs that set day, month and year separately. */
export function dateParts(date: Date): DateParts {
  const long = dayParts.formatToParts(date);
  const short = shortParts.formatToParts(date);
  const pick = (parts: Intl.DateTimeFormatPart[], type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const monthNumber = new Intl.DateTimeFormat("en-IN", { timeZone: TIME_ZONE, month: "2-digit" }).format(date);
  return {
    weekday: pick(long, "weekday"),
    weekdayShort: pick(short, "weekday"),
    day: pick(long, "day"),
    month: pick(long, "month"),
    monthShort: pick(short, "month"),
    monthNumber,
    year: pick(long, "year"),
  };
}

/** "Sunday, 25 January 2027" — assembled from parts so the punctuation is ours, not the locale's. */
export function formatDay(date: Date): string {
  const p = dateParts(date);
  return `${p.weekday}, ${p.day} ${p.month} ${p.year}`;
}

/** "25 January 2027". */
export function formatDate(date: Date): string {
  const p = dateParts(date);
  return `${p.day} ${p.month} ${p.year}`;
}

/** "Sun, 25 Jan". */
export function formatShortDay(date: Date): string {
  const p = dateParts(date);
  return `${p.weekdayShort}, ${p.day} ${p.monthShort}`;
}

/** "6:30 pm". */
export function formatTime(date: Date): string {
  return timeFormat.format(date).replace(/\s?(am|pm)$/i, (m) => ` ${m.trim().toLowerCase()}`);
}

export function googleCalendarUrl(event: InvitationEvent, title: string): string {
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

/** The owner's map link, or a Maps search for the venue — undefined when there is nothing to search for. */
export function directionsUrl(event: Pick<InvitationEvent, "mapUrl" | "venueName" | "address">): string | undefined {
  if (event.mapUrl) return event.mapUrl;
  const query = [event.venueName, event.address].filter(Boolean).join(", ");
  return query ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}` : undefined;
}

/** tel: and wa.me links. A bare 10-digit number is taken as Indian (+91). */
export function phoneLinks(phone: string): { tel: string; whatsapp?: string } {
  const digits = phone.replace(/[^\d+]/g, "");
  const bare = digits.replace(/^\+/, "");
  const international = digits.startsWith("+") ? bare : bare.length === 10 ? `91${bare}` : bare;
  return {
    tel: `tel:${digits.startsWith("+") ? digits : `+${international}`}`,
    whatsapp: international.length >= 11 ? `https://wa.me/${international}` : undefined,
  };
}

/** First letter, uppercased — grapheme-safe enough for names in Latin and Indic scripts. */
export function initialOf(name: string): string {
  return (Array.from(name.trim())[0] ?? "").toLocaleUpperCase("en-IN");
}

/** "Aditya & Meera", "Rahul weds Priya", "Kabir and Zoya" → the two names; otherwise null. */
export function splitPair(title: string): [string, string] | null {
  const parts = title
    .split(/\s+(?:&|and|weds|\+|❤|♥)\s+/i)
    .map((part) => part.trim())
    .filter(Boolean);
  return parts.length === 2 ? [parts[0], parts[1]] : null;
}
