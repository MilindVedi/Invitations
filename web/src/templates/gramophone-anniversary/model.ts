import { toKitModel, type KitEvent, type KitModel } from "../kit/model";
import { hashString } from "../kit/random";
import type { ViewableSite } from "../kit/types";
import { paletteFor, type GramophonePalette } from "./config";

/**
 * The kit's reading of the site plus what Gramophone prints on top: the
 * centre label's lines and sizes, the years ("2002 — 2027"), the track list
 * split into side A and side B, and a request-slip number. Every
 * guest-visible word still comes from the site or config.ts.
 */

export interface Track {
  code: string;
  title: string;
  date?: string;
  text?: string;
  photo?: string;
}

export interface LabelLine {
  text: string;
  /** Font size in label units (the label SVG is 200 wide). */
  size: number;
}

export interface GramophoneModel extends KitModel {
  palette: string;
  colours: GramophonePalette;
  /** One entry per name: the couple, or the single honoree / title. */
  names: string[];
  /** "Alok & Nandini" for alt text and the sign-off. */
  displayNames: string;
  /** Characters in the longest unbreakable word — sizes the big names. */
  longestWord: number;
  /** "2002 — 2027" when a numeric milestone is set, else the event year. */
  yearsLine?: string;
  /** The milestone when it is a plain number ("25"), for the sleeve's roundel. */
  milestoneNumber?: string;
  /** The label's title lines, above the spindle. */
  labelLines: LabelLine[];
  sides: { name: "A" | "B"; tracks: Track[] }[];
  slipNumber: string;
  invocationLang?: string;
  /** "13 February 2027", or a range when events span days. */
  dateRange?: string;
}

function scriptLang(text: string | undefined): string | undefined {
  if (!text) return undefined;
  if (/[ऀ-ॿ]/.test(text)) return "hi";
  if (/[ঀ-৿]/.test(text)) return "bn";
  if (/[਀-੿]/.test(text)) return "pa";
  if (/[઀-૿]/.test(text)) return "gu";
  if (/[؀-ۿ]/.test(text)) return "ur";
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

/** The venue when there is one event; with several, the locality every address shares. */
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

/**
 * Shrikhand averages about 0.7em a character. The label's title band is
 * about 128 units wide; a line never prints larger than 22 or smaller than 9.
 */
function labelLine(text: string, width = 128, max = 22): LabelLine {
  const chars = Math.max(1, Array.from(text).length);
  return { text, size: Math.max(9, Math.min(max, Math.floor((width / (chars * 0.7)) * 10) / 10)) };
}

export function toGramophoneModel(site: ViewableSite): GramophoneModel {
  const kit = toKitModel(site);
  const colours = paletteFor(kit.palette);
  const names = kit.pair ? [...kit.pair] : [kit.honorees[0] ?? kit.title];
  const displayNames = kit.pair ? `${kit.pair[0]} & ${kit.pair[1]}` : names[0];
  const longestWord = Math.max(4, ...names.flatMap((n) => n.split(/\s+/)).map((w) => Array.from(w).length));

  const milestone = kit.milestone?.trim();
  const milestoneNumber = milestone && /^\d{1,3}$/.test(milestone) ? milestone : undefined;
  const year = kit.events[0]?.date.year;
  const yearsLine = year ? (milestoneNumber ? `${Number(year) - Number(milestoneNumber)} — ${year}` : year) : undefined;

  const labelLines = kit.pair ? [labelLine(`${kit.pair[0]} &`), labelLine(kit.pair[1], 140)] : [labelLine(names[0], 140, 24)];
  // Both lines of a pair share one size, so the label reads as one title.
  if (labelLines.length === 2) {
    const size = Math.min(labelLines[0].size, labelLines[1].size);
    labelLines.forEach((line) => (line.size = size));
  }

  const half = kit.story.length > 2 ? Math.ceil(kit.story.length / 2) : kit.story.length;
  const toTrack =
    (side: "A" | "B") =>
    (item: KitModel["story"][number], i: number): Track => ({ code: `${side}${i + 1}`, ...item });
  const sideA = kit.story.slice(0, half).map(toTrack("A"));
  const sideB = kit.story.slice(half).map(toTrack("B"));
  const sides = [
    { name: "A" as const, tracks: sideA },
    { name: "B" as const, tracks: sideB },
  ].filter((s) => s.tracks.length > 0);

  return {
    ...kit,
    palette: kit.palette ?? "lal",
    colours,
    names,
    displayNames,
    longestWord,
    yearsLine,
    milestoneNumber,
    labelLines,
    sides,
    slipNumber: String(hashString(site.slug) % 10_000).padStart(4, "0"),
    invocationLang: scriptLang(kit.invocation),
    countdown: kit.countdown ? { ...kit.countdown, label: kit.countdown.label.replace(/^the\s+/i, "") } : undefined,
    dateRange: dateRange(kit.events),
    placeLine: placeLine(kit.events),
  };
}
