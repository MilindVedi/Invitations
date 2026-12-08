import { toKitModel, type KitEvent, type KitModel } from "../kit/model";
import { hashString } from "../kit/random";
import type { ViewableSite } from "../kit/types";
import { knitChart, knittable, type Stitch } from "./chart";
import { paletteFor, type KnitPalette } from "./config";

/**
 * The shared kit model plus what only Sweater draws: the knitting chart with
 * the initials worked in, the lines the names take and how large they can be.
 * Every guest-visible word still comes from the site.
 */

export interface GalleryTile {
  src: string;
  span: "full" | "half";
}

export interface KnitModel extends KitModel {
  palette: string;
  colours: KnitPalette;
  /** One line per name: the parents-to-be, or the title when there is no pair. */
  names: string[];
  /** Characters in the longest single word of the names — sizes the type. */
  longestWord: number;
  chart: Stitch[][];
  seed: number;
  /** "Riya & Karan" for alt text and the sign-off. */
  displayNames: string;
  /** "R & K" — what is knitted into the sweater, for its alt text. */
  knittedLabel: string;
  dateRange?: string;
  tiles: GalleryTile[];
}

/** "12 – 13 February 2027" — first to last event, India time. */
function dateRange(events: KitEvent[]): string | undefined {
  const first = events[0]?.date;
  const last = events[events.length - 1]?.date;
  if (!first || !last) return undefined;
  if (first.day === last.day && first.month === last.month && first.year === last.year) return `${first.day} ${first.month} ${first.year}`;
  if (first.month === last.month && first.year === last.year) return `${first.day} – ${last.day} ${last.month} ${last.year}`;
  if (first.year === last.year) return `${first.day} ${first.month} – ${last.day} ${last.month} ${last.year}`;
  return `${first.day} ${first.month} ${first.year} – ${last.day} ${last.month} ${last.year}`;
}

/** Full / half / half, repeated — never a half photo left alone at the end. */
function tiles(photos: string[]): GalleryTile[] {
  const out: GalleryTile[] = photos.map((src, i) => ({ src, span: i % 3 === 0 ? "full" : "half" }));
  const last = out[out.length - 1];
  const beforeLast = out[out.length - 2];
  if (last && last.span === "half" && (!beforeLast || beforeLast.span !== "half")) last.span = "full";
  return out;
}

export function toKnitModel(site: ViewableSite): KnitModel {
  const kit = toKitModel(site);
  const names = kit.pair ? [...kit.pair] : [kit.title];
  const longestWord = Math.max(4, ...names.flatMap((n) => n.split(/\s+/)).map((w) => Array.from(w).length));
  // The initials, if they are Latin capitals; a pair with one unknittable initial becomes a lone heart.
  const letters = kit.initials.map(knittable);
  const knitLetters = letters.every(Boolean) ? letters : [];
  const knittedLabel = knitLetters.length ? knitLetters.join(" & ") : "a heart";

  return {
    ...kit,
    palette: kit.palette ?? "sarson",
    colours: paletteFor(kit.palette),
    names,
    longestWord,
    chart: knitChart(knitLetters),
    seed: hashString(site.slug),
    displayNames: kit.pair ? `${kit.pair[0]} & ${kit.pair[1]}` : kit.title,
    knittedLabel,
    countdown: kit.countdown ? { ...kit.countdown, label: kit.countdown.label.replace(/^the\s+/i, "") } : undefined,
    dateRange: dateRange(kit.events),
    placeLine: kit.events.length === 1 ? (kit.events[0].venueName ?? kit.events[0].address) : undefined,
    tiles: tiles(kit.gallery),
  };
}
