import { toKitModel, type KitEvent, type KitModel } from "../kit/model";
import type { ViewableSite } from "../kit/types";
import { paletteFor, type UbaalPalette } from "./config";

/**
 * The shared kit model plus what Ubaal adds: the names as lines and how large
 * they may be set, a date range, a one-line "where" and the gallery's rhythm.
 * Every guest-visible word still comes from the site.
 */

export interface GalleryTile {
  src: string;
  span: "full" | "half";
}

export interface UbaalModel extends KitModel {
  colours: UbaalPalette;
  /** One line per name: a pair, or the title ("The Kulkarni family"). */
  names: string[];
  /** Characters in the longest single word of the names — sizes the display type. */
  longestWord: number;
  /** Characters in the whole name block, so a long family title steps down a size. */
  totalLength: number;
  displayNames: string;
  dateRange?: string;
  tiles: GalleryTile[];
}

/** BCP-47 tag for text that is not in Latin script. */
export function langOf(text: string | undefined): string | undefined {
  if (!text) return undefined;
  if (/[઀-૿]/.test(text)) return "gu";
  if (/[ऀ-ॿ]/.test(text)) return "hi";
  if (/[ఀ-౿]/.test(text)) return "te";
  if (/[ಀ-೿]/.test(text)) return "kn";
  if (/[஀-௿]/.test(text)) return "ta";
  if (/[ഀ-ൿ]/.test(text)) return "ml";
  if (/[ঀ-৿]/.test(text)) return "bn";
  return undefined;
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

/** The venue for one event, or the venue every event shares; else the locality all addresses share. */
function placeLine(events: KitEvent[]): string | undefined {
  if (events.length === 0) return undefined;
  const venues = new Set(events.map((e) => e.venueName ?? ""));
  if (venues.size === 1 && events[0].venueName) return events[0].venueName;
  if (events.length === 1) return events[0].address;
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

function rhythm(photos: string[]): GalleryTile[] {
  const tiles: GalleryTile[] = photos.map((src, i) => ({ src, span: i % 3 === 0 ? "full" : "half" }));
  const last = tiles[tiles.length - 1];
  const beforeLast = tiles[tiles.length - 2];
  if (last && last.span === "half" && (!beforeLast || beforeLast.span !== "half")) last.span = "full";
  return tiles;
}

export function toUbaalModel(site: ViewableSite): UbaalModel {
  const kit = toKitModel(site);
  const names = kit.pair ? [...kit.pair] : [kit.title];
  const longestWord = Math.max(5, ...names.flatMap((n) => n.split(/\s+/)).map((w) => Array.from(w).length));

  return {
    ...kit,
    colours: paletteFor(kit.palette),
    names,
    longestWord,
    totalLength: Array.from(names.join(" ")).length,
    displayNames: kit.pair ? `${kit.pair[0]} & ${kit.pair[1]}` : kit.title,
    dateRange: dateRange(kit.events),
    placeLine: placeLine(kit.events),
    countdown: kit.countdown ? { ...kit.countdown, label: kit.countdown.label.replace(/^the\s+/i, "") } : undefined,
    tiles: rhythm(kit.gallery),
  };
}
