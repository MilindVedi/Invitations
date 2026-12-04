import { toKitModel, type KitEvent, type KitModel } from "../kit/model";
import type { ViewableSite } from "../kit/types";
import { paletteFor, type BanarasiPalette } from "./config";

/**
 * The shared kit model plus what only Banarasi draws: the lines the woven
 * names take and how large they can be, the language of the invocation, the
 * date span of the wedding and the gallery's layout. Every guest-visible word
 * still comes from the site.
 */

export interface GalleryTile {
  src: string;
  /** Full-width landscape or half-width portrait. */
  span: "full" | "half";
}

export interface BanarasiModel extends KitModel {
  palette: string;
  colours: BanarasiPalette;
  /** One line per name: the couple, or the title when there is no pair. */
  names: string[];
  /** Characters in the longest single word of the names — sizes the zari type. */
  longestWord: number;
  /** BCP-47 tag for the invocation when it is not in Latin script. */
  invocationLang?: string;
  tiles: GalleryTile[];
  /** "Aditi & Shaurya" for alt text and the sign-off. */
  displayNames: string;
  /** "13 February 2027", or "12 – 14 February 2027" when the events span days. */
  dateRange?: string;
}

function scriptLang(text: string | undefined): string | undefined {
  if (!text) return undefined;
  if (/[ऀ-ॿ]/.test(text)) return "hi";
  if (/[਀-੿]/.test(text)) return "pa";
  if (/[઀-૿]/.test(text)) return "gu";
  if (/[ঀ-৿]/.test(text)) return "bn";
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

/** The venue when there is one event; with several, the locality every address shares ("Varanasi, Uttar Pradesh"). */
function placeLine(events: KitEvent[]): string | undefined {
  if (events.length === 1) return events[0].venueName ?? events[0].address;
  const tails = events.map((e) =>
    (e.address ?? "")
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean),
  );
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
function layoutTiles(photos: string[]): GalleryTile[] {
  const tiles: GalleryTile[] = photos.map((src, i) => ({ src, span: i % 3 === 0 ? "full" : "half" }));
  const last = tiles[tiles.length - 1];
  const beforeLast = tiles[tiles.length - 2];
  if (last && last.span === "half" && (!beforeLast || beforeLast.span !== "half")) last.span = "full";
  return tiles;
}

export function toBanarasiModel(site: ViewableSite): BanarasiModel {
  const kit = toKitModel(site);
  const names = kit.pair ? [...kit.pair] : [kit.title];
  const longestWord = Math.max(4, ...names.flatMap((n) => n.split(/\s+/)).map((w) => Array.from(w).length));

  return {
    ...kit,
    palette: kit.palette ?? "lal",
    colours: paletteFor(kit.palette),
    names,
    longestWord,
    invocationLang: scriptLang(kit.invocation),
    countdown: kit.countdown ? { ...kit.countdown, label: kit.countdown.label.replace(/^the\s+/i, "") } : undefined,
    tiles: layoutTiles(kit.gallery),
    displayNames: kit.pair ? `${kit.pair[0]} & ${kit.pair[1]}` : kit.title,
    dateRange: dateRange(kit.events),
    placeLine: placeLine(kit.events),
  };
}
