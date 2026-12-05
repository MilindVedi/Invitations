import { toKitModel, type KitEvent, type KitModel } from "../kit/model";
import type { ViewableSite } from "../kit/types";
import { paletteFor, TIMING, type AnguthiPalette } from "./config";

/**
 * The shared kit model plus what only Anguthi draws: the two engravings
 * inside the rings, the hallmark stamps, the beats of the ring moment, and
 * the gallery rhythm. Every guest-visible word still comes from the site.
 */

export interface GalleryTile {
  src: string;
  span: "full" | "half";
}

export interface Hallmark {
  day: string;
  month: string;
  year: string;
  /** "Sunday, 14 February 2027" for screen readers. */
  label: string;
}

/** When each beat of the ring moment starts, in ms after opening. */
export interface Beats {
  /** Delay of letter i of engraving A is engraveA + i * step; B follows A. */
  engraveA: number;
  engraveB: number;
  step: number;
  stamps: number;
  after: number;
  settle: number;
}

export interface AnguthiModel extends KitModel {
  palette: string;
  colours: AnguthiPalette;
  /** One line per name: the couple, or the title when there is no pair. */
  names: string[];
  /** Characters in the longest single word of the names — sizes the display type. */
  longestWord: number;
  /** "Meher & Kabir" for alt text and the sign-off. */
  displayNames: string;
  /** "12 – 13 February 2027" — only when the events span more than one day. */
  dateRange?: string;
  /** Engraved inside the left ring and the right ring. */
  engraving: [string, string | undefined];
  hallmark?: Hallmark;
  beats: Beats;
  tiles: GalleryTile[];
}

function dateRange(events: KitEvent[]): string | undefined {
  const first = events[0]?.date;
  const last = events[events.length - 1]?.date;
  if (!first || !last) return undefined;
  if (first.day === last.day && first.month === last.month && first.year === last.year) return undefined;
  if (first.month === last.month && first.year === last.year) return `${first.day} – ${last.day} ${last.month} ${last.year}`;
  if (first.year === last.year) return `${first.day} ${first.month} – ${last.day} ${last.month} ${last.year}`;
  return `${first.day} ${first.month} ${first.year} – ${last.day} ${last.month} ${last.year}`;
}

/** The venue for one event; for several, the locality every address shares, else nothing. */
function placeLine(events: KitEvent[]): string | undefined {
  if (events.length === 1) return events[0].venueName ?? events[0].address;
  const tails = events.map((e) => (e.address ?? "").split(",").map((part) => part.trim()).filter(Boolean));
  if (tails.length === 0 || tails.some((t) => t.length === 0)) return undefined;
  const shared: string[] = [];
  for (let k = 1; k <= Math.min(...tails.map((t) => t.length)); k++) {
    const part = tails[0][tails[0].length - k];
    if (tails.every((t) => t[t.length - k].toLowerCase() === part.toLowerCase())) shared.unshift(part);
    else break;
  }
  return shared.length ? shared.slice(-2).join(", ") : undefined;
}

/** Full, half, half — repeated, and never a half photo left alone at the end. */
function rhythm(photos: string[]): GalleryTile[] {
  const tiles: GalleryTile[] = photos.map((src, i) => ({ src, span: i % 3 === 0 ? "full" : "half" }));
  const last = tiles[tiles.length - 1];
  const beforeLast = tiles[tiles.length - 2];
  if (last && last.span === "half" && (!beforeLast || beforeLast.span !== "half")) last.span = "full";
  return tiles;
}

function beatsFor(engraving: [string, string | undefined], hasHallmark: boolean): Beats {
  const lenA = Array.from(engraving[0]).length;
  const lenB = engraving[1] ? Array.from(engraving[1]).length : 0;
  const letters = Math.max(1, lenA + lenB);
  const step = Math.min(TIMING.engraveStep, Math.floor(TIMING.engraveMax / letters));
  const engraveA = TIMING.engraveStart;
  const engraveB = engraveA + lenA * step;
  const engraved = engraveA + letters * step;
  const stamps = engraved + 120;
  const after = stamps + (hasHallmark ? 3 * TIMING.stampGap + 160 : 0);
  return { engraveA, engraveB, step, stamps, after, settle: after + 3 * TIMING.afterGap + TIMING.settlePad };
}

export function toAnguthiModel(site: ViewableSite): AnguthiModel {
  const kit = toKitModel(site);
  const names = kit.pair ? [...kit.pair] : [kit.title];
  const longestWord = Math.max(5, ...names.flatMap((n) => n.split(/\s+/)).map((w) => Array.from(w).length));
  const first = kit.events[0];
  const hallmark: Hallmark | undefined = first
    ? { day: first.date.day, month: first.date.monthShort, year: first.date.year, label: first.dayLabel }
    : undefined;
  // A single guest of honour: the name in one ring, the date (as a jeweller engraves it) in the other.
  const engraving: [string, string | undefined] = kit.pair
    ? [kit.pair[0], kit.pair[1]]
    : [names[0] ?? "", first ? `${first.date.day.padStart(2, "0")}.${first.date.monthNumber}.${first.date.year}` : undefined];

  return {
    ...kit,
    palette: kit.palette ?? "champagne",
    colours: paletteFor(kit.palette),
    names,
    longestWord,
    displayNames: kit.pair ? `${kit.pair[0]} & ${kit.pair[1]}` : kit.title,
    dateRange: dateRange(kit.events),
    placeLine: placeLine(kit.events),
    countdown: kit.countdown ? { ...kit.countdown, label: kit.countdown.label.replace(/^the\s+/i, "") } : undefined,
    engraving,
    hallmark,
    beats: beatsFor(engraving, Boolean(hallmark)),
    tiles: rhythm(kit.gallery),
  };
}
