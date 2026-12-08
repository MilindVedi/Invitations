import { toKitModel, type KitEvent, type KitModel } from "../kit/model";
import type { ViewableSite } from "../kit/types";
import { paletteFor, type GodhPalette } from "./config";

/**
 * The shared kit model plus what Godh adds: whose name is woven into the
 * pallu (the mother-to-be when the hosts say who she is), how large it may be
 * set, a date range and a one-line "where", and the gallery's rhythm. Every
 * guest-visible word still comes from the site.
 */

export interface GalleryTile {
  src: string;
  span: "full" | "half";
}

export interface GodhModel extends KitModel {
  palette: string;
  colours: GodhPalette;
  /** The name woven large in the border. */
  woven: string;
  /** Her partner, woven smaller beneath — only when there is a pair. */
  partner?: string;
  /** Sizing unit for the woven name: characters in its longest word (the partner line counts at half). */
  fitLength: number;
  /** "Riya & Karan" for alt text and the sign-off. */
  displayNames: string;
  dateRange?: string;
  tiles: GalleryTile[];
}

const MOTHER = /\b(mom|mum|mother|maa|amma|aai|mommy)(-| )?to(-| )?be\b|\bmother\b|\bexpecting\b/i;

/** BCP-47 tag for text that is not in Latin script. */
export function langOf(text: string | undefined): string | undefined {
  if (!text) return undefined;
  if (/[ऀ-ॿ]/.test(text)) return "mr";
  if (/[઀-૿]/.test(text)) return "gu";
  if (/[஀-௿]/.test(text)) return "ta";
  if (/[ಀ-೿]/.test(text)) return "kn";
  if (/[ఀ-౿]/.test(text)) return "te";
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

/** The venue for one event; for several, the locality every address shares, else nothing. */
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

/** Full / half / half, repeated — never a half print left alone at the end. */
function prints(photos: string[]): GalleryTile[] {
  const tiles: GalleryTile[] = photos.map((src, i) => ({
    src,
    span: i % 3 === 0 ? "full" : "half",
  }));
  const last = tiles[tiles.length - 1];
  const beforeLast = tiles[tiles.length - 2];
  if (last && last.span === "half" && (!beforeLast || beforeLast.span !== "half")) last.span = "full";
  return tiles;
}

const longestWord = (text: string) => Math.max(0, ...text.split(/\s+/).map((w) => Array.from(w).length));

export function toGodhModel(site: ViewableSite): GodhModel {
  const kit = toKitModel(site);
  const mother = kit.hosts.find((h) => h.role && MOTHER.test(h.role) && !/grand|nani|dadi|aaji/i.test(h.role))?.name.trim();

  let woven: string;
  let partner: string | undefined;
  if (kit.pair) {
    const [a, b] = kit.pair;
    const motherIsB = mother && b.toLowerCase() === mother.toLowerCase();
    woven = motherIsB ? b : a;
    partner = motherIsB ? a : b;
  } else {
    woven = mother || kit.honorees[0] || kit.title;
  }

  return {
    ...kit,
    palette: kit.palette ?? "haldi",
    colours: paletteFor(kit.palette),
    woven,
    partner,
    fitLength: Math.max(4, longestWord(woven), partner ? Math.ceil((longestWord(partner) + 2) * 0.5) : 0),
    displayNames: kit.pair ? `${kit.pair[0]} & ${kit.pair[1]}` : woven,
    dateRange: dateRange(kit.events),
    placeLine: placeLine(kit.events),
    countdown: kit.countdown ? { ...kit.countdown, label: kit.countdown.label.replace(/^the\s+/i, "") } : undefined,
    tiles: prints(kit.gallery),
  };
}
