import { toKitModel, type KitEvent, type KitModel } from "../kit/model";
import { hashString, seeded } from "../kit/random";
import type { ViewableSite } from "../kit/types";
import { paletteFor, type InstantPalette } from "./config";

/**
 * The shared kit model plus what only Instant draws: the caption lines, how
 * each snapshot lies on the page (tilt, tape, doodle, colour field — seeded by
 * the site, so the scatter is stable between server and browser and from one
 * keystroke to the next), and a tilt per pinned card.
 */

export type Doodle = "heart" | "star" | "ring" | "sparkle" | "smile";

/** How one photo lies on the page. */
export interface Lay {
  /** Degrees. */
  tilt: number;
  /** Washi tape across the top: offset (% of width, from the centre) and angle. */
  tape: { colour: string; x: number; angle: number };
  /** Colour field when there is no picture: CSS gradient. */
  field: string;
  doodle: Doodle;
}

export interface Snapshot extends Lay {
  title: string;
  date?: string;
  text?: string;
  photo?: string;
}

export interface Tile extends Lay {
  src: string;
}

export interface InstantEvent extends KitEvent {
  tilt: number;
}

export interface InstantModel extends Omit<KitModel, "events" | "story"> {
  colours: InstantPalette;
  /** Caption lines in the photo's border: ["Tara", "& Kabir"] or ["Ishaan"]. */
  caption: string[];
  /** Characters in the longest caption line — sizes the handwriting to fit. */
  captionLen: number;
  /** Cover look when there is no photo. */
  coverLay: Lay;
  story: Snapshot[];
  tiles: Tile[];
  events: InstantEvent[];
  /** "Tara & Kabir" for alt text and the sign-off. */
  displayNames: string;
  /** "13 February 2027", or "12 – 13 February 2027" when the events span days. */
  dateRange?: string;
  /** BCP-47 tag for text that is not in Latin script. */
  invocationLang?: string;
}

const DOODLES: Doodle[] = ["heart", "star", "ring", "sparkle", "smile"];

/** Devanagari and friends: Kalam covers Devanagari; others fall back to the system. */
export function langOf(text: string | undefined): string | undefined {
  if (!text) return undefined;
  if (/[ऀ-ॿ]/.test(text)) return "hi";
  if (/[਀-੿]/.test(text)) return "pa";
  if (/[઀-૿]/.test(text)) return "gu";
  if (/[஀-௿]/.test(text)) return "ta";
  if (/[ఀ-౿]/.test(text)) return "te";
  if (/[ഀ-ൿ]/.test(text)) return "ml";
  if (/[ঀ-৿]/.test(text)) return "bn";
  if (/[؀-ۿ]/.test(text)) return "ur";
  return undefined;
}

/** "12 – 13 February 2027", "30 January – 1 February 2027" — first to last event, India time. */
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

function layer(colours: InstantPalette, seed: number) {
  const rand = seeded(seed);
  let side = rand() < 0.5 ? -1 : 1;
  return (i: number, maxTilt: number): Lay => {
    // Alternate the lean so neighbours never tip the same way; vary how far.
    side = -side;
    const tilt = side * (1 + rand() * (maxTilt - 1));
    const [from, to] = colours.fields[i % colours.fields.length];
    const angle = 140 + Math.round(rand() * 80);
    return {
      tilt: Math.round(tilt * 10) / 10,
      tape: {
        colour: colours.tapes[i % colours.tapes.length],
        x: Math.round((rand() - 0.5) * 30),
        angle: Math.round((rand() - 0.5) * 16),
      },
      field: `linear-gradient(${angle}deg, ${from}, ${to})`,
      doodle: DOODLES[i % DOODLES.length],
    };
  };
}

export function toInstantModel(site: ViewableSite): InstantModel {
  const kit = toKitModel(site);
  const colours = paletteFor(kit.palette);
  const seed = hashString(`${kit.slug}:${kit.title}`);
  const lay = layer(colours, seed);

  const caption = kit.pair ? [kit.pair[0], `& ${kit.pair[1]}`] : [kit.title];
  const captionLen = Math.max(4, ...caption.flatMap((line) => line.split(/\s+/)).map((w) => Array.from(w).length));

  return {
    ...kit,
    colours,
    caption,
    captionLen,
    coverLay: { ...lay(0, 3), doodle: "heart" },
    story: kit.story.map((moment, i) => ({ ...moment, ...lay(i + 1, 4.5) })),
    tiles: kit.gallery.map((src, i) => ({ src, ...lay(i + 2, 4) })),
    events: kit.events.map((event, i) => ({ ...event, tilt: i % 2 === 0 ? -0.8 : 0.9 })),
    countdown: kit.countdown ? { ...kit.countdown, label: kit.countdown.label.replace(/^the\s+/i, "") } : undefined,
    displayNames: kit.pair ? `${kit.pair[0]} & ${kit.pair[1]}` : kit.title,
    dateRange: dateRange(kit.events),
    placeLine: placeLine(kit.events),
    invocationLang: langOf(kit.invocation),
  };
}
