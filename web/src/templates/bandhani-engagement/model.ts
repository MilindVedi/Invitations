import { toKitModel, type KitEvent, type KitModel } from "../kit/model";
import type { ViewableSite } from "../kit/types";
import { DEFAULT_PALETTE, paletteFor, type BandhaniPalette } from "./config";

/**
 * The shared kit model plus the little Bandhani adds: the names as lines and
 * how large they may be set, a date range and a one-line "where", the
 * gallery's rhythm, and the language of any non-Latin text. Every
 * guest-visible word still comes from the site.
 */

export interface GalleryTile {
  src: string;
  /** Full column width, or half (two side by side). */
  span: "full" | "half";
}

export interface BandhaniModel extends KitModel {
  palette: string;
  colours: BandhaniPalette;
  /** One line per name: the couple, or the title when there is no pair. */
  names: string[];
  /** Characters in the longest single word of the names — sizes the display type. */
  longestWord: number;
  /** "Dhruvi & Kavan" for alt text and the sign-off. */
  displayNames: string;
  /** "12 February 2027", or "11 – 12 February 2027" when the events span days. */
  dateRange?: string;
  tiles: GalleryTile[];
}

/** BCP-47 tag for text that is not in Latin script, so screen readers and fonts pick the right voice. */
export function langOf(text: string | undefined): string | undefined {
  if (!text) return undefined;
  if (/[઀-૿]/.test(text)) return "gu";
  if (/[ऀ-ॿ]/.test(text)) return "hi";
  if (/[਀-੿]/.test(text)) return "pa";
  if (/[؀-ۿ]/.test(text)) return "ur";
  return undefined;
}

/** First to last event, India time. */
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

/** Full / half / half, repeated — and never a half tile left alone at the end. */
function tiles(photos: string[]): GalleryTile[] {
  const out: GalleryTile[] = photos.map((src, i) => ({ src, span: i % 3 === 0 ? "full" : "half" }));
  const last = out[out.length - 1];
  const beforeLast = out[out.length - 2];
  if (last && last.span === "half" && (!beforeLast || beforeLast.span !== "half")) last.span = "full";
  return out;
}

export function toBandhaniModel(site: ViewableSite): BandhaniModel {
  const kit = toKitModel(site);
  const names = kit.pair ? [...kit.pair] : [kit.title];
  return {
    ...kit,
    palette: kit.palette ?? DEFAULT_PALETTE,
    colours: paletteFor(kit.palette),
    names,
    longestWord: Math.max(5, ...names.flatMap((n) => n.split(/\s+/)).map((w) => Array.from(w).length)),
    displayNames: kit.pair ? `${kit.pair[0]} & ${kit.pair[1]}` : kit.title,
    countdown: kit.countdown ? { ...kit.countdown, label: kit.countdown.label.replace(/^the\s+/i, "") } : undefined,
    dateRange: dateRange(kit.events),
    placeLine: placeLine(kit.events),
    tiles: tiles(kit.gallery),
  };
}
