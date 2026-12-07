import { toKitModel, type KitEvent, type KitModel } from "../kit/model";
import type { ViewableSite } from "../kit/types";
import { paletteFor, type BanyanPalette } from "./config";

/**
 * The shared kit model plus what only Banyan draws: how many growth rings the
 * trunk gets (and whether that number is the owner's own, so it may be shown
 * as words), the names as lines and how large they may be set, a date range
 * and a one-line "where". Every guest-visible word still comes from the site.
 */

export interface BanyanModel extends KitModel {
  palette: string;
  colours: BanyanPalette;
  /** Growth rings to draw: the years married when the content says so, else a quiet fixed number. */
  rings: number;
  /** "Forty" — only when `rings` came from the owner's words. Never shown for the fallback. */
  ringsWords?: string;
  /** One line per name: the couple, or the title when there is no pair. */
  names: string[];
  /** Characters in the longest single word of the names — sizes the display type. */
  longestWord: number;
  /** "Prakash & Shobha" for alt text and the sign-off. */
  displayNames: string;
  dateRange?: string;
}

/** Rings drawn when the years are not known. Never printed. */
const FALLBACK_RINGS = 22;
const MAX_RINGS = 90;

/** Anniversary names that mean a number of years. */
const JUBILEES: [RegExp, number][] = [
  [/\bsilver\b/i, 25],
  [/\bpearl\b/i, 30],
  [/\bcoral\b/i, 35],
  [/\bruby\b/i, 40],
  [/\bsapphire\b/i, 45],
  [/\bgold(en)?\b/i, 50],
  [/\bemerald\b/i, 55],
  [/\bdiamond\b/i, 60],
  [/\bplatinum\b/i, 70],
];

/** Years married, read from what the owner wrote — or undefined. */
export function yearsFrom(kit: Pick<KitModel, "milestone" | "title" | "subtitle">): number | undefined {
  const inRange = (n: number) => (Number.isInteger(n) && n >= 1 && n <= MAX_RINGS ? n : undefined);
  const lead = kit.milestone?.match(/\d+/)?.[0];
  if (lead) {
    const n = inRange(Number(lead));
    if (n) return n;
  }
  const sub = kit.subtitle?.match(/\b(\d{1,2})\s*(?:years?|yrs?|st|nd|rd|th)\b/i)?.[1];
  if (sub) {
    const n = inRange(Number(sub));
    if (n) return n;
  }
  const text = [kit.milestone, kit.title, kit.subtitle].filter(Boolean).join(" ");
  for (const [word, years] of JUBILEES) if (word.test(text)) return years;
  return undefined;
}

const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

/** 1–99 in words: "Forty", "Twenty-five". */
export function inWords(n: number): string {
  if (n < 20) return ONES[n];
  const tens = TENS[Math.floor(n / 10)];
  return n % 10 ? `${tens}-${ONES[n % 10].toLowerCase()}` : tens;
}

/** "12 – 13 February 2027", "30 January – 1 February 2027" — first to last event, India time. */
function dateRange(events: KitEvent[]): string | undefined {
  const first = events[0]?.date;
  const last = events[events.length - 1]?.date;
  if (!first || !last) return undefined;
  if (first.day === last.day && first.month === last.month && first.year === last.year) return `${first.day} ${first.month} ${first.year}`;
  if (first.month === last.month && first.year === last.year) return `${first.day} – ${last.day} ${last.month} ${last.year}`;
  if (first.year === last.year) return `${first.day} ${first.month} – ${last.day} ${last.month} ${last.year}`;
  return `${first.day} ${first.month} ${first.year} – ${last.day} ${last.month} ${last.year}`;
}

/** The venue when every event is in one place; otherwise the first event's venue only if there is one event. */
function placeLine(events: KitEvent[]): string | undefined {
  const venues = new Set(events.map((e) => e.venueName ?? e.address).filter(Boolean));
  return venues.size === 1 ? [...venues][0] : undefined;
}

export function toBanyanModel(site: ViewableSite): BanyanModel {
  const kit = toKitModel(site);
  const years = yearsFrom(kit);
  const names = kit.pair ? [...kit.pair] : [kit.title];
  const longestWord = Math.max(4, ...names.flatMap((n) => n.split(/\s+/)).map((w) => Array.from(w).length));

  return {
    ...kit,
    palette: kit.palette ?? "teak",
    colours: paletteFor(kit.palette),
    rings: years ?? FALLBACK_RINGS,
    ringsWords: years ? inWords(years) : undefined,
    names,
    longestWord,
    displayNames: kit.pair ? `${kit.pair[0]} & ${kit.pair[1]}` : kit.title,
    countdown: kit.countdown ? { ...kit.countdown, label: kit.countdown.label.replace(/^the\s+/i, "") } : undefined,
    dateRange: dateRange(kit.events),
    placeLine: placeLine(kit.events),
  };
}
