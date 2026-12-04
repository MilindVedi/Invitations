import { toKitModel, type KitEvent, type KitModel } from "../kit/model";
import type { ViewableSite } from "../kit/types";
import { paletteFor, type NoorPalette } from "./config";

/**
 * The shared kit model plus the few things only Noor draws: which lines the
 * names take and how large they can be, the script direction of the
 * invocation, the date range and the one-line place. Every guest-visible word
 * still comes from the site.
 */
export interface NoorModel extends KitModel {
  palette: string;
  colours: NoorPalette;
  /** One line per name: the couple, or the title when there is no pair. */
  names: string[];
  /** Characters in the longest single word of the names — sizes the type. */
  longestWord: number;
  /** True when the invocation is written in Arabic script (Arabic, Urdu…) — set right to left. */
  invocationRtl: boolean;
  /** "Ayesha & Zayan" for alt text and the sign-off. */
  displayNames: string;
  /** "13 February 2027", or "12 – 13 February 2027" when the events span days. */
  dateRange?: string;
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

/**
 * Where, in one line: the venue when there is one event; with several, the
 * locality every address shares ("Hyderabad, Telangana"), else nothing.
 */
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

export function toNoorModel(site: ViewableSite): NoorModel {
  const kit = toKitModel(site);
  const names = kit.pair ? [...kit.pair] : [kit.title];
  const longestWord = Math.max(4, ...names.flatMap((n) => n.split(/\s+/)).map((w) => Array.from(w).length));

  return {
    ...kit,
    palette: kit.palette ?? "zumurrud",
    colours: paletteFor(kit.palette),
    names,
    longestWord,
    invocationRtl: /[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]/.test(kit.invocation ?? ""),
    countdown: kit.countdown ? { ...kit.countdown, label: kit.countdown.label.replace(/^the\s+/i, "") } : undefined,
    displayNames: kit.pair ? `${kit.pair[0]} & ${kit.pair[1]}` : kit.title,
    dateRange: dateRange(kit.events),
    placeLine: placeLine(kit.events),
  };
}
