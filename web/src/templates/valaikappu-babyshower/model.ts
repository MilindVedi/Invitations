import { toKitModel, type KitEvent, type KitModel } from "../kit/model";
import type { ViewableSite } from "../kit/types";
import { DEFAULT_PALETTE, paletteFor, type ValaikappuPalette } from "./config";

/**
 * The shared kit model plus what only Valaikappu draws: the names' lines and
 * how large they can be, the script of anything the owner typed, a date range
 * and the gallery's shape. Every guest-visible word still comes from the site.
 */

export interface GalleryTile {
  src: string;
  span: "full" | "half";
}

export interface ValaikappuModel extends KitModel {
  palette: string;
  colours: ValaikappuPalette;
  /** One line per name: the parents-to-be, or the title when there is no pair. */
  names: string[];
  /** Characters in the longest single word of the names — sizes the type. */
  longestWord: number;
  tiles: GalleryTile[];
  /** "Meenakshi & Karthik" for alt text and the sign-off. */
  displayNames: string;
  dateRange?: string;
}

/** BCP-47 tag for text that is not in Latin script, so the right font and shaping apply. */
export function langOf(text: string | undefined): string | undefined {
  if (!text) return undefined;
  if (/[஀-௿]/.test(text)) return "ta";
  if (/[ఀ-౿]/.test(text)) return "te";
  if (/[ಀ-೿]/.test(text)) return "kn";
  if (/[ഀ-ൿ]/.test(text)) return "ml";
  if (/[ऀ-ॿ]/.test(text)) return "hi";
  if (/[઀-૿]/.test(text)) return "gu";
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

/** The venue when there is one event; with several, the locality every address shares, else nothing. */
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

/** Full / half / half, repeated — never a half tile left alone at the end. */
function tilesFor(photos: string[]): GalleryTile[] {
  const tiles: GalleryTile[] = photos.map((src, i) => ({ src, span: i % 3 === 0 ? "full" : "half" }));
  const last = tiles[tiles.length - 1];
  const beforeLast = tiles[tiles.length - 2];
  if (last && last.span === "half" && (!beforeLast || beforeLast.span !== "half")) last.span = "full";
  return tiles;
}

export function toValaikappuModel(site: ViewableSite): ValaikappuModel {
  const kit = toKitModel(site);
  const names = kit.pair ? [...kit.pair] : [kit.title];
  const longestWord = Math.max(5, ...names.flatMap((n) => n.split(/\s+/)).map((w) => Array.from(w).length));

  return {
    ...kit,
    palette: kit.palette ?? DEFAULT_PALETTE,
    colours: paletteFor(kit.palette),
    names,
    longestWord,
    countdown: kit.countdown ? { ...kit.countdown, label: kit.countdown.label.replace(/^the\s+/i, "") } : undefined,
    tiles: tilesFor(kit.gallery),
    displayNames: kit.pair ? `${kit.pair[0]} & ${kit.pair[1]}` : kit.title,
    dateRange: dateRange(kit.events),
    placeLine: placeLine(kit.events),
  };
}
