import { toKitModel, type KitEvent, type KitModel } from "../kit/model";
import { hashString } from "../kit/random";
import type { ViewableSite } from "../kit/types";
import { COPY, JUBILEES, paletteFor, type VarmalaPalette } from "./config";
import { layoutGarland, PAIR_LOOP, SOLO_LOOP, type GarlandLayout } from "./garland";

/**
 * The shared kit model plus what only Varmala draws: the garland each name
 * wears, the jubilee line above the names, the programme grouped by day and
 * the then-and-now gallery. Every guest-visible word still comes from the site.
 */

export interface VarmalaName {
  text: string;
  /** Characters in its longest word — sizes the name to its loop. */
  len: number;
  garland: GarlandLayout;
}

export interface ProgrammeDay {
  /** "Sunday, 24 January 2027" — shown only when the programme spans days. */
  label?: string;
  events: KitEvent[];
}

export interface VarmalaModel extends KitModel {
  palette: string;
  colours: VarmalaPalette;
  names: VarmalaName[];
  /** "The golden jubilee of", "32 years of", or nothing. */
  leadLine?: string;
  displayNames: string;
  dateRange?: string;
  programme: ProgrammeDay[];
  invocationLang?: string;
}

export function langOf(text: string | undefined): string | undefined {
  if (!text) return undefined;
  if (/[ऀ-ॿ]/.test(text)) return "hi";
  if (/[઀-૿]/.test(text)) return "gu";
  if (/[਀-੿]/.test(text)) return "pa";
  if (/[஀-௿]/.test(text)) return "ta";
  if (/[ఀ-౿]/.test(text)) return "te";
  if (/[ಀ-೿]/.test(text)) return "kn";
  if (/[ഀ-ൿ]/.test(text)) return "ml";
  if (/[ঀ-৿]/.test(text)) return "bn";
  return undefined;
}

function longestWord(text: string): number {
  return Math.max(4, ...text.split(/\s+/).map((w) => Array.from(w).length));
}

function dateRange(events: KitEvent[]): string | undefined {
  const first = events[0]?.date;
  const last = events[events.length - 1]?.date;
  if (!first || !last) return undefined;
  if (first.day === last.day && first.month === last.month && first.year === last.year) return `${first.day} ${first.month} ${first.year}`;
  if (first.month === last.month && first.year === last.year) return `${first.day} – ${last.day} ${last.month} ${last.year}`;
  if (first.year === last.year) return `${first.day} ${first.month} – ${last.day} ${last.month} ${last.year}`;
  return `${first.day} ${first.month} ${first.year} – ${last.day} ${last.month} ${last.year}`;
}

/** The venue for one event; with several, the locality every address shares ("Navrangpura, Ahmedabad"). */
function placeLine(events: KitEvent[]): string | undefined {
  if (events.length === 0) return undefined;
  const venues = new Set(events.map((e) => e.venueName).filter(Boolean));
  if (events.length === 1 || (venues.size === 1 && events.every((e) => e.venueName))) return events[0].venueName ?? events[0].address;
  const tails = events.map((e) => (e.address ?? "").split(",").map((part) => part.trim()).filter(Boolean));
  if (tails.some((t) => t.length === 0)) return undefined;
  const shared: string[] = [];
  for (let k = 1; k <= Math.min(...tails.map((t) => t.length)); k++) {
    const part = tails[0][tails[0].length - k];
    if (tails.every((t) => t[t.length - k].toLowerCase() === part.toLowerCase())) shared.unshift(part);
    else break;
  }
  return shared.length ? shared.slice(-2).join(", ") : undefined;
}

function programme(events: KitEvent[]): ProgrammeDay[] {
  const days: ProgrammeDay[] = [];
  for (const event of events) {
    const last = days[days.length - 1];
    if (last && last.label === event.dayLabel) last.events.push(event);
    else days.push({ label: event.dayLabel, events: [event] });
  }
  // One day: the date is already in the hero, so the programme reads as times only.
  if (days.length === 1) days[0].label = undefined;
  return days;
}

export function toVarmalaModel(site: ViewableSite): VarmalaModel {
  const kit = toKitModel(site);
  const colours = paletteFor(kit.palette);
  const texts = kit.pair ? [...kit.pair] : [kit.title];
  const seed = hashString(site.slug || "varmala");
  const names: VarmalaName[] = texts.map((text, i) => ({
    text,
    len: longestWord(text),
    garland: layoutGarland(kit.pair ? PAIR_LOOP : SOLO_LOOP, colours.garlands[i] ?? colours.garlands[0], seed + i * 7919),
  }));
  const milestone = kit.milestone?.match(/\d+/)?.[0];
  const leadLine = milestone ? (JUBILEES[milestone] ?? COPY.yearsOf(milestone)) : undefined;

  return {
    ...kit,
    palette: kit.palette ?? "suvarna",
    colours,
    names,
    // A title that is itself the jubilee ("50 years of Ramesh & Sushila") has said it already.
    leadLine: /\d/.test(kit.title) ? undefined : leadLine,
    displayNames: kit.pair ? `${kit.pair[0]} & ${kit.pair[1]}` : kit.title,
    countdown: kit.countdown ? { ...kit.countdown, label: kit.countdown.label.replace(/^the\s+/i, "") } : undefined,
    dateRange: dateRange(kit.events),
    placeLine: placeLine(kit.events),
    programme: programme(kit.events),
    invocationLang: langOf(kit.invocation),
  };
}
