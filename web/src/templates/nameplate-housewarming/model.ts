import { toKitModel, type KitEvent, type KitModel } from "../kit/model";
import type { ViewableSite } from "../kit/types";
import { DEFAULT_PALETTE, paletteFor, type NaamPalette } from "./config";

/**
 * The shared kit model plus what only Naam draws: the words painted on the
 * plate (split into letters for the brush), the owner line and the short
 * address the signwriter fits beneath. Every guest-visible word still comes
 * from the site.
 */

export interface NaamModel extends KitModel {
  palette: string;
  colours: NaamPalette;
  /** The house name as typed — or the hosts when there is no title. */
  plateName: string;
  /** plateName as words of letters (grapheme clusters), for the brush. */
  plateWords: string[][];
  /** Letters in the longest word / in the whole name — size the painted type. */
  longestWord: number;
  totalChars: number;
  /** The first host, painted small under the name ("Ramaswamy & Lakshmi Iyer"). */
  owner?: string;
  /** "No. 27, 9th Cross" — the first two parts of the first event's address, or its venue. */
  plateAddress?: string;
  /** "13 February 2027", or a range when the events span days. */
  dateRange?: string;
}

/** BCP-47 tag for text that is not in Latin script. */
export function langOf(text: string | undefined): string | undefined {
  if (!text) return undefined;
  if (/[ऀ-ॿ]/.test(text)) return "hi";
  if (/[஀-௿]/.test(text)) return "ta";
  if (/[ಀ-೿]/.test(text)) return "kn";
  if (/[ఀ-౿]/.test(text)) return "te";
  if (/[ഀ-ൿ]/.test(text)) return "ml";
  if (/[઀-૿]/.test(text)) return "gu";
  if (/[਀-੿]/.test(text)) return "pa";
  if (/[ঀ-৿]/.test(text)) return "bn";
  return undefined;
}

const segmenter = typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter("en", { granularity: "grapheme" }) : null;

function letters(word: string): string[] {
  return segmenter ? Array.from(segmenter.segment(word), (s) => s.segment) : Array.from(word);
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

/** Where, in one line: the venue for one event; with several, the locality every address shares. */
function placeLine(events: KitEvent[]): string | undefined {
  if (events.length === 1) return events[0].venueName ?? events[0].address;
  const tails = events.map((e) => (e.address ?? "").split(",").map((part) => part.trim()).filter(Boolean));
  if (tails.length === 0 || tails.some((t) => t.length === 0)) return events[0]?.venueName;
  const shared: string[] = [];
  for (let k = 1; k <= Math.min(...tails.map((t) => t.length)); k++) {
    const part = tails[0][tails[0].length - k];
    if (tails.every((t) => t[t.length - k].toLowerCase() === part.toLowerCase())) shared.unshift(part);
    else break;
  }
  return shared.length ? shared.slice(-2).join(", ") : events[0]?.venueName;
}

function shortAddress(event: KitEvent | undefined): string | undefined {
  if (!event) return undefined;
  const parts = (event.address ?? "").split(",").map((p) => p.trim()).filter(Boolean);
  if (parts.length) return parts.slice(0, 2).join(", ");
  return event.venueName;
}

export function toNaamModel(site: ViewableSite): NaamModel {
  const kit = toKitModel(site);
  const colours = paletteFor(kit.palette);
  const plateName = kit.title.trim() || kit.hosts[0]?.name || "";
  const plateWords = plateName.split(/\s+/).filter(Boolean).map(letters);
  const owner = kit.show("hosts") ? kit.hosts.find((h) => h.name.trim() && h.name.trim().toLowerCase() !== plateName.toLowerCase())?.name : undefined;

  return {
    ...kit,
    palette: kit.palette && kit.palette in { neela: 1, lakdi: 1, granite: 1 } ? kit.palette : DEFAULT_PALETTE,
    colours,
    plateName,
    plateWords,
    longestWord: Math.max(5, ...plateWords.map((w) => w.length)),
    totalChars: Math.max(8, plateWords.reduce((n, w) => n + w.length + 1, -1)),
    owner,
    plateAddress: shortAddress(kit.events[0]),
    countdown: kit.countdown ? { ...kit.countdown, label: kit.countdown.label.replace(/^the\s+/i, "") } : undefined,
    dateRange: dateRange(kit.events),
    placeLine: placeLine(kit.events),
  };
}
