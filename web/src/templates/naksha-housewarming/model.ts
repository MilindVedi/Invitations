import { toKitModel, type KitEvent, type KitModel } from "../kit/model";
import type { ViewableSite } from "../kit/types";
import { paletteFor, type NakshaPalette } from "./config";

/**
 * The kit model plus what the drawing needs: who goes in the title block and
 * how large they can be lettered, the date and site cells, the gallery's
 * rhythm, and the language of any non-Latin text. Every guest-visible word
 * still comes from the site.
 */

export interface NakshaModel extends KitModel {
  palette: string;
  colours: NakshaPalette;
  /** The title block's name: the hero title ("The Sharma family", "Rohan & Priya"). */
  name: string;
  /** Long names are lettered smaller so they never break mid-word. */
  nameSize: "l" | "m" | "s" | "xs";
  /** "Sunday, 24 January 2027", or a range when the events span days. */
  dateCell?: string;
  /** "9:15 am" — the first event's start. */
  timeCell?: string;
  /** The first event's venue, and its address underneath. */
  siteCell?: { venue?: string; address?: string };
  tiles: { src: string; span: "full" | "half" }[];
}

/** BCP-47 tag for text that is not in Latin script, so screen readers and fonts pick the right voice. */
export function langOf(text: string | undefined): string | undefined {
  if (!text) return undefined;
  if (/[ऀ-ॿ]/.test(text)) return "hi";
  if (/[஀-௿]/.test(text)) return "ta";
  if (/[ఀ-౿]/.test(text)) return "te";
  if (/[ಀ-೿]/.test(text)) return "kn";
  if (/[ഀ-ൿ]/.test(text)) return "ml";
  if (/[অ-৿]/.test(text)) return "bn";
  if (/[઀-૿]/.test(text)) return "gu";
  return undefined;
}

function dateCell(events: KitEvent[]): string | undefined {
  const first = events[0];
  const last = events[events.length - 1];
  if (!first || !last) return undefined;
  const a = first.date;
  const b = last.date;
  if (a.day === b.day && a.month === b.month && a.year === b.year) return first.dayLabel;
  if (a.month === b.month && a.year === b.year) return `${a.day} – ${b.day} ${b.month} ${b.year}`;
  if (a.year === b.year) return `${a.day} ${a.month} – ${b.day} ${b.month} ${b.year}`;
  return `${a.day} ${a.month} ${a.year} – ${b.day} ${b.month} ${b.year}`;
}

/** Full, half, half — repeated, and never a half photo left alone at the end. */
function rhythm(photos: string[]): NakshaModel["tiles"] {
  const tiles: NakshaModel["tiles"] = photos.map((src, i) => ({ src, span: i % 3 === 0 ? "full" : "half" }));
  const last = tiles[tiles.length - 1];
  const beforeLast = tiles[tiles.length - 2];
  if (last && last.span === "half" && (!beforeLast || beforeLast.span !== "half")) last.span = "full";
  return tiles;
}

export function toNakshaModel(site: ViewableSite): NakshaModel {
  const kit = toKitModel(site);
  const name = kit.title.trim();
  const longest = Math.max(0, ...name.split(/\s+/).map((w) => Array.from(w).length));
  const length = Array.from(name).length;
  const nameSize = length > 36 || longest > 14 ? "xs" : length > 24 || longest > 11 ? "s" : length > 14 || longest > 8 ? "m" : "l";
  const first = kit.events[0];

  return {
    ...kit,
    palette: kit.palette ?? "blueprint",
    colours: paletteFor(kit.palette),
    name,
    nameSize,
    dateCell: dateCell(kit.events),
    timeCell: first ? first.timeLabel.split(" – ")[0] : undefined,
    siteCell: first && (first.venueName || first.address) ? { venue: first.venueName, address: first.address } : undefined,
    countdown: kit.countdown ? { ...kit.countdown, label: kit.countdown.label.replace(/^the\s+/i, "") } : undefined,
    tiles: rhythm(kit.gallery),
  };
}
