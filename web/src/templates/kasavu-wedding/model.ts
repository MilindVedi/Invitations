import { toKitModel, type KitEvent, type KitModel } from "../kit/model";
import type { ViewableSite } from "../kit/types";
import { paletteFor, type KasavuPalette } from "./config";

/**
 * The shared kit model plus the little Kasavu adds: the names as lines and how
 * large they may be set, a date range and a one-line "where", the gallery's
 * rhythm, and the language of any non-Latin text. Every guest-visible word
 * still comes from the site.
 */

export interface GalleryTile {
  src: string;
  /** Full column width, or half (two side by side). */
  span: "full" | "half";
}

export interface KasavuModel extends KitModel {
  palette: string;
  colours: KasavuPalette;
  /** One line per name: the couple, or the title when there is no pair. */
  names: string[];
  /** Characters in the longest single word of the names — sizes the display type. */
  longestWord: number;
  /** "Devika & Nikhil" for alt text and the sign-off. */
  displayNames: string;
  /** "12 February 2027", or "11 – 12 February 2027" when the events span days. */
  dateRange?: string;
  tiles: GalleryTile[];
}

/** BCP-47 tag for text that is not in Latin script, so screen readers and fonts pick the right voice. */
export function langOf(text: string | undefined): string | undefined {
  if (!text) return undefined;
  if (/[ഀ-ൿ]/.test(text)) return "ml";
  if (/[஀-௿]/.test(text)) return "ta";
  if (/[ऀ-ॿ]/.test(text)) return "hi";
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

/** The venue for one event; for several, the locality every address shares ("Kochi, Kerala"), else nothing. */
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

export function toKasavuModel(site: ViewableSite): KasavuModel {
  const kit = toKitModel(site);
  const names = kit.pair ? [...kit.pair] : [kit.title];
  const longestWord = Math.max(5, ...names.flatMap((n) => n.split(/\s+/)).map((w) => Array.from(w).length));

  return {
    ...kit,
    palette: kit.palette ?? "kasavu",
    colours: paletteFor(kit.palette),
    names,
    longestWord,
    displayNames: kit.pair ? `${kit.pair[0]} & ${kit.pair[1]}` : kit.title,
    dateRange: dateRange(kit.events),
    placeLine: placeLine(kit.events),
    countdown: kit.countdown ? { ...kit.countdown, label: kit.countdown.label.replace(/^the\s+/i, "") } : undefined,
    tiles: rhythm(kit.gallery),
  };
}
