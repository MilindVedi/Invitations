import { toKitModel, type KitModel } from "../kit/model";
import { hashString } from "../kit/random";
import type { ViewableSite } from "../kit/types";
import { COPY, paletteFor, type TicketPalette } from "./config";

/**
 * The kit model plus what the ticket prints: the journey's name (the hosts,
 * as a "special" train), from / to, the date the press stamps, a serial
 * number, and the sizes the long lines need to fit the card.
 */
export interface TicketStamp {
  day: string;
  month: string;
  year: string;
  time: string;
}

export interface TicketModel extends KitModel {
  colours: TicketPalette;
  /** "Vikram & Anjali Kapoor invite you" — or a plain invitation line. */
  inviteLine: string;
  /** Short host names for sign-offs. */
  hostNames?: string;
  /** The journey's name on the card: "Vikram & Anjali Kapoor Special", or the title. */
  journey: string;
  /** Destination: the first event's venue (or address, or name). */
  destination: string;
  stamp: TicketStamp | null;
  serial: string;
  /** Characters in the longest word / whole line — sizes the printed lines. */
  journeyFit: { word: number; total: number };
  destinationFit: { word: number; total: number };
  titleSize: "xl" | "lg" | "md";
}

const fit = (text: string) => {
  const words = text.split(/\s+/).filter(Boolean);
  return { word: Math.max(4, ...words.map((w) => Array.from(w).length)), total: Math.max(6, Array.from(text).length) };
};

export function toTicketModel(site: ViewableSite): TicketModel {
  const kit = toKitModel(site);
  const names = kit.hosts.map((h) => h.name.trim()).filter(Boolean);
  let hostsLine: string | undefined;
  if (names.length === 1) hostsLine = names[0];
  else if (names.length > 1) {
    const joined = `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
    hostsLine = joined.length <= 30 ? joined : names[0];
  }
  const showHosts = kit.show("hosts") && hostsLine;
  const plural = hostsLine ? /\s(&|and)\s|s[’']$/i.test(hostsLine) : false;
  const inviteLine = showHosts ? `${hostsLine} ${plural ? COPY.inviteMany : COPY.inviteOne}` : COPY.invitedPlain;

  const journey = showHosts ? `${hostsLine} ${COPY.card.special}` : kit.title;
  const first = kit.events[0];
  const destination =
    first?.venueName?.trim() || first?.address?.split(",")[0]?.trim() || first?.name?.trim() || kit.title;

  const stamp: TicketStamp | null = first
    ? {
        day: first.date.day.padStart(2, "0"),
        month: first.date.monthShort,
        year: first.date.year.slice(-2),
        time: first.timeLabel.split(" – ")[0],
      }
    : null;

  const words = kit.title.split(/\s+/);
  const longest = Math.max(...words.map((w) => Array.from(w).length));
  const total = Array.from(kit.title).length;
  const titleSize = longest <= 9 && total <= 26 ? "xl" : longest <= 13 && total <= 46 ? "lg" : "md";

  return {
    ...kit,
    colours: paletteFor(kit.palette),
    inviteLine,
    hostNames: names.length ? (names.length === 1 ? names[0] : names.slice(0, 2).join(" and ")) : undefined,
    journey,
    destination,
    stamp,
    serial: String(hashString(site.slug + kit.title) % 100000).padStart(5, "0"),
    journeyFit: fit(journey),
    destinationFit: fit(destination),
    titleSize,
  };
}
