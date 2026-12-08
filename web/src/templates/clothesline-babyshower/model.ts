import { toKitModel, type KitEvent, type KitModel } from "../kit/model";
import type { ViewableSite } from "../kit/types";
import { paletteFor, type AanganPalette, type GarmentKind } from "./config";

/**
 * The shared kit model plus what only Aangan draws: which garment hangs where
 * on the two lines, how each name is set across the cotton (long words broken
 * into printable pieces, sized to fit), a one-line date and place for the tag,
 * and the gallery's rhythm. Every guest-visible word still comes from the site.
 */

/** A name as it is block-printed: one line per piece, a hyphen where a long word was broken. */
export interface Print {
  lines: { text: string; hyphen: boolean }[];
  /** Characters in the longest line (hyphen included) — sizes the type to the garment's width. */
  len: number;
}

export interface Slot {
  id: string;
  kind: GarmentKind | "tag";
  /** Centre along the rope, 0–1: phone and wide screens. */
  x: number;
  xd: number;
  /** Width in % of the rope's length (phone / wide), capped at max px. */
  w: number;
  wd: number;
  max: number;
  /** What is printed on it: a name, the ampersand, or nothing. */
  print?: Print | "amp";
}

export interface GalleryTile {
  src: string;
  span: "full" | "half";
}

export interface AanganModel extends KitModel {
  palette: string;
  colours: AanganPalette;
  names: string[];
  /** The upper line (the names) and the lower one (the small things and the date tag). */
  lines: [Slot[], Slot[]];
  displayNames: string;
  dateRange?: string;
  /** "Saturday" when everything is on one day — set small above the date on the tag. */
  weekday?: string;
  tiles: GalleryTile[];
}

const VOWEL = /[aeiouyAEIOUY]/;

/** Break a word longer than nine letters near its middle, after a vowel where possible ("Venkata-raghavan"). */
function splitWord(word: string): string[] {
  const chars = Array.from(word);
  if (chars.length <= 9) return [word];
  const mid = chars.length / 2;
  let best = Math.round(mid);
  let bestDistance = Infinity;
  for (let i = 3; i <= chars.length - 3; i++) {
    if (VOWEL.test(chars[i - 1]) && !VOWEL.test(chars[i]) && /\p{L}/u.test(chars[i])) {
      const distance = Math.abs(i - mid);
      if (distance < bestDistance) {
        best = i;
        bestDistance = distance;
      }
    }
  }
  return [...splitWord(chars.slice(0, best).join("")), ...splitWord(chars.slice(best).join(""))];
}

export function toPrint(name: string): Print {
  const lines = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .flatMap((word) => {
      const pieces = splitWord(word);
      return pieces.map((text, i) => ({ text, hyphen: i < pieces.length - 1 }));
    });
  const len = Math.max(3, ...lines.map((l) => Array.from(l.text).length + (l.hyphen ? 1 : 0)));
  return { lines, len };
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

/** The venue for one event; for several, the locality every address shares ("Jaipur, Rajasthan"), else nothing. */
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

function rhythm(photos: string[]): GalleryTile[] {
  const tiles: GalleryTile[] = photos.map((src, i) => ({ src, span: i % 3 === 0 ? "full" : "half" }));
  const last = tiles[tiles.length - 1];
  const beforeLast = tiles[tiles.length - 2];
  if (last && last.span === "half" && (!beforeLast || beforeLast.span !== "half")) last.span = "full";
  return tiles;
}

/**
 * Who hangs where. Two names: the jhabla and the kurta carry one each with
 * the langot between them printed "&". One name: a larger kurta in the middle.
 * The lower line always has the small things — cap, booties — and, when there
 * is a date or a place, a cloth tag between them.
 */
function hang(names: string[], hasTag: boolean): [Slot[], Slot[]] {
  const left = hasTag ? { x: 0.13, xd: 0.3 } : { x: 0.3, xd: 0.4 };
  const right = hasTag ? { x: 0.87, xd: 0.7 } : { x: 0.7, xd: 0.6 };
  const tag: Slot[] = hasTag ? [{ id: "tag", kind: "tag", x: 0.5, xd: 0.5, w: 52, wd: 25, max: 330 }] : [];

  if (names.length >= 2) {
    return [
      [
        { id: "a", kind: "jhabla", x: 0.23, xd: 0.32, w: 40, wd: 22, max: 270, print: toPrint(names[0]) },
        { id: "amp", kind: "langot", x: 0.5, xd: 0.5, w: 13, wd: 8, max: 110, print: "amp" },
        { id: "b", kind: "kurta", x: 0.77, xd: 0.68, w: 40, wd: 22, max: 270, print: toPrint(names[1]) },
      ],
      [{ id: "topi", kind: "topi", ...left, w: 18, wd: 8.5, max: 112 }, ...tag, { id: "booties", kind: "booties", ...right, w: 18, wd: 8, max: 110 }],
    ];
  }
  return [
    [
      { id: "topi", kind: "topi", x: 0.13, xd: 0.3, w: 18, wd: 8.5, max: 112 },
      { id: "a", kind: "kurta", x: 0.5, xd: 0.5, w: 52, wd: 27, max: 330, print: toPrint(names[0] ?? "") },
      { id: "booties", kind: "booties", x: 0.87, xd: 0.7, w: 18, wd: 8, max: 110 },
    ],
    [{ id: "langot", kind: "langot", ...left, w: 15, wd: 7, max: 96 }, ...tag, { id: "jhabla", kind: "jhabla", ...right, w: 19, wd: 8.5, max: 112 }],
  ];
}

export function toAanganModel(site: ViewableSite): AanganModel {
  const kit = toKitModel(site);
  const names = kit.pair ? [...kit.pair] : [kit.title];
  const range = dateRange(kit.events);
  const place = placeLine(kit.events);

  return {
    ...kit,
    palette: kit.palette ?? "chuna",
    colours: paletteFor(kit.palette),
    names,
    lines: hang(names, Boolean(range || place)),
    displayNames: kit.pair ? `${kit.pair[0]} & ${kit.pair[1]}` : kit.title,
    dateRange: range,
    weekday: kit.events.length > 0 && kit.events.every((e) => e.dayLabel === kit.events[0].dayLabel) ? kit.events[0].date.weekday : undefined,
    placeLine: place,
    countdown: kit.countdown ? { ...kit.countdown, label: kit.countdown.label.replace(/^the\s+/i, "") } : undefined,
    tiles: rhythm(kit.gallery),
  };
}
