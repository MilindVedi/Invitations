import { TIME_ZONE } from "../kit/format";
import { toKitModel, type KitModel } from "../kit/model";
import { hashString } from "../kit/random";
import type { ViewableSite } from "../kit/types";
import { COPY, paletteFor, type ScratchPalette } from "./config";

/**
 * The shared kit model plus what only the Scratch Card prints: the prize line
 * under the foil, a serial number, the gallery shape and the small print.
 * Every guest-visible word about the party still comes from the site.
 */

export interface ScratchModel extends KitModel {
  palette: string;
  colours: ScratchPalette;
  /** Under the foil: "Rhea", or "Aanya & Vihaan" for twins. */
  prizeName: string;
  /** Characters in the longest word of the prize name — sizes the type. */
  longestWord: number;
  /** "an evening with", from the hour of the first event. */
  withWhom: string;
  /** "Sat, 13 Feb, 8:00 pm" — the first event, printed under the name. */
  prizeWhen?: string;
  /** "482917" — stable per site. */
  serial: string;
  /** Series letter on the ticket: the first initial. */
  series: string;
  /** The small print, in order. */
  terms: string[];
  displayName: string;
}

const hourFormat = new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, hour: "numeric", hour12: false });

export function toScratchModel(site: ViewableSite): ScratchModel {
  const kit = toKitModel(site);
  const colours = paletteFor(kit.palette);
  const prizeName = kit.pair ? `${kit.pair[0]} & ${kit.pair[1]}` : (kit.honorees[0] ?? kit.title);
  const longestWord = Math.max(4, ...prizeName.split(/\s+/).map((w) => Array.from(w).length));
  const first = kit.events[0];
  const hour = first ? Number(hourFormat.format(new Date(first.startsAt))) % 24 : undefined;

  const dress = kit.events.find((e) => e.dressCode)?.dressCode;
  const terms = [
    COPY.terms.cake,
    COPY.terms.gifts,
    COPY.terms.cash,
    ...(dress ? [COPY.terms.dress(dress)] : []),
    ...(kit.rsvp.enabled && kit.rsvp.open && kit.rsvp.deadlineLabel ? [COPY.terms.deadline(kit.rsvp.deadlineLabel)] : []),
    COPY.terms.dance,
    COPY.terms.playlist,
  ];

  return {
    ...kit,
    palette: kit.palette ?? "pista",
    colours,
    prizeName,
    longestWord,
    withWhom: COPY.withWhom(hour),
    prizeWhen: first ? `${first.shortDayLabel}, ${first.timeLabel.split(" – ")[0]}` : undefined,
    serial: String(hashString(`${site.slug}:${kit.title}`) % 1_000_000).padStart(6, "0"),
    series: kit.initials[0]?.toUpperCase() ?? "W",
    terms,
    displayName: kit.pair ? `${kit.pair[0]} & ${kit.pair[1]}` : (kit.honorees[0] ?? kit.title),
  };
}
