import { toKitModel, type KitEvent, type KitModel } from "../kit/model";
import type { ViewableSite } from "../kit/types";
import { paletteFor, type ChaabiPalette } from "./config";

/**
 * The kit model plus what Chaabi draws on top of it: what is punched into
 * each side of the key-tag and how large those letters can be. Every
 * guest-visible word still comes from the site.
 */
export interface ChaabiModel extends KitModel {
  palette: string;
  colours: ChaabiPalette;
  /** The back of the tag, one entry per line: the pair with "&" between, or the title. */
  tagLines: string[];
  /** Size of the punched letters, in cqi of the tag: fits the longest line across and every line down. */
  tagFont: number;
  /** The front of the tag: the day of the first event, or the initials. */
  tagFront: { day: string; month: string; year: string } | { initials: string };
  /** "Nandini & Arjun" for alt text and the sign-off. */
  displayName: string;
  /** "14 February 2027", or "13 – 14 February 2027" when the events span days. */
  dateRange?: string;
  /** BCP-47 tag for the invocation when it is not in Latin script. */
  invocationLang?: string;
}

function scriptLang(text: string | undefined): string | undefined {
  if (!text) return undefined;
  if (/[ऀ-ॿ]/.test(text)) return "hi";
  if (/[஀-௿]/.test(text)) return "ta";
  if (/[ಀ-೿]/.test(text)) return "kn";
  if (/[ఀ-౿]/.test(text)) return "te";
  if (/[ഀ-ൿ]/.test(text)) return "ml";
  if (/[ঀ-৿]/.test(text)) return "bn";
  if (/[઀-૿]/.test(text)) return "gu";
  if (/[਀-੿]/.test(text)) return "pa";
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

/** The venue when there is one event (or all share it); else the locality every address shares. */
function placeLine(events: KitEvent[]): string | undefined {
  if (events.length === 0) return undefined;
  const venues = new Set(events.map((e) => e.venueName ?? e.address));
  if (venues.size === 1) return events[0].venueName ?? events[0].address;
  const tails = events.map((e) => (e.address ?? "").split(",").map((part) => part.trim()).filter(Boolean));
  if (tails.some((t) => t.length === 0)) return undefined;
  const shared: string[] = [];
  for (let k = 1; k <= Math.min(...tails.map((t) => t.length)); k++) {
    const part = tails[0][tails[0].length - k];
    if (tails.every((t) => t[t.length - k].toLowerCase() === part.toLowerCase())) shared.unshift(part);
    else break;
  }
  return shared.length ? shared.slice(-2).join(", ") : undefined;
}

/**
 * The tag is a fixed size, so the letters shrink to fit it: a line of up to
 * 13 characters stays on one row, longer ones wrap into balanced rows (never
 * splitting a word). Capitals in Familjen Grotesk with the punch tracking run
 * about 0.76em a character; the tag's text box is ~84cqi wide and ~34cqi tall.
 */
function fitTag(lines: string[], pair: boolean): number {
  let need = 6;
  let rows = 0;
  for (const line of lines) {
    if (line === "&") continue;
    const chars = Array.from(line).length;
    const longestWord = Math.max(...line.split(/\s+/).map((w) => Array.from(w).length));
    const lineRows = Math.max(1, Math.ceil(chars / 13));
    rows += lineRows;
    need = Math.max(need, longestWord, lineRows > 1 ? Math.ceil(chars / lineRows) + 1 : chars);
  }
  const byWidth = 104 / need;
  const byHeight = 34 / (1.05 * (rows + (pair ? 0.7 : 0)));
  return Number(Math.min(byWidth, byHeight, 13).toFixed(2));
}

export function toChaabiModel(site: ViewableSite): ChaabiModel {
  const kit = toKitModel(site);
  const tagLines = kit.pair ? [kit.pair[0], "&", kit.pair[1]] : [kit.title];
  const tagFont = fitTag(tagLines, Boolean(kit.pair));
  const first = kit.events[0];

  return {
    ...kit,
    palette: kit.palette ?? "peetal",
    colours: paletteFor(kit.palette),
    tagLines,
    tagFont,
    tagFront: first
      ? { day: first.date.day, month: first.date.monthShort, year: first.date.year }
      : { initials: kit.initials.join(" & ") || "·" },
    displayName: kit.pair ? `${kit.pair[0]} & ${kit.pair[1]}` : kit.title,
    dateRange: dateRange(kit.events),
    placeLine: placeLine(kit.events),
    invocationLang: scriptLang(kit.invocation),
  };
}
