import { toKitModel, type KitEvent, type KitModel } from "../kit/model";
import { hashString, seeded } from "../kit/random";
import type { ViewableSite } from "../kit/types";
import { COPY, DEFAULT_PALETTE, paletteFor, type ChitthiPalette } from "./config";

/**
 * The kit model plus what only Chitthi draws: the postmark (the first event's
 * date and the post office it would be franked at), the letter's one sentence
 * about when and where, the sender block on the outside of the card, and how
 * large the handwritten title can be. Every guest-visible word still comes
 * from the site or from COPY.
 */

export interface PostmarkData {
  /** Top arc: the post office (the locality of the first venue), else the weekday. */
  office: string;
  /** "12 JAN" — postmark convention, so set in capitals. */
  dayMonth: string;
  year: string;
  /** Bottom arc: "6:30 PM". */
  time: string;
}

export interface ChitthiEvent extends KitEvent {
  postmark: PostmarkData;
  /** A slight, seeded tilt for the event's postmark, in degrees. */
  tilt: number;
}

export interface ChitthiModel extends Omit<KitModel, "events"> {
  palette: string;
  colours: ChitthiPalette;
  events: ChitthiEvent[];
  /** Characters in the title's longest word and in all of it — sizes the handwriting. */
  titleLongest: number;
  titleChars: number;
  invocationLang?: string;
  /** The letter's sentence about when and where. */
  whenWhere?: string;
  /** "Kamla & Mohan Lal Joshi" for the outside of the card and the closing. */
  sender?: string;
  /** Locality line under the sender. */
  senderPlace?: string;
  pincode?: string;
  postmark?: PostmarkData;
  /** Seeded tilts for photographs, so the prints never sit perfectly square. */
  tilts: number[];
}

function scriptLang(text: string | undefined): string | undefined {
  if (!text) return undefined;
  if (/[ऀ-ॿ]/.test(text)) return "hi";
  return undefined;
}

/** The parts of an address after the street — "Almora", "Uttarakhand" — with any PIN taken out. */
function localities(address: string | undefined): string[] {
  return (address ?? "")
    .split(",")
    .map((part) => part.replace(/\b\d{6}\b/, "").trim())
    .filter(Boolean);
}

function officeOf(event: KitEvent): string | undefined {
  const parts = localities(event.address);
  if (parts.length >= 3) return parts[parts.length - 2];
  if (parts.length === 2) return parts[1];
  return parts[0] ?? event.venueName;
}

function postmarkOf(event: KitEvent): PostmarkData {
  const office = (officeOf(event) ?? event.date.weekday).toLocaleUpperCase("en-IN");
  return {
    office: office.length > 18 ? `${office.slice(0, 17).trim()}.` : office,
    dayMonth: `${event.date.day} ${event.date.monthShort}`.toLocaleUpperCase("en-IN"),
    year: event.date.year,
    time: event.timeLabel.split(" – ")[0].toLocaleUpperCase("en-IN"),
  };
}

/** "12 – 13 January 2027" — first to last event. */
function dateRange(events: KitEvent[]): string | undefined {
  const first = events[0]?.date;
  const last = events[events.length - 1]?.date;
  if (!first || !last) return undefined;
  if (first.day === last.day && first.month === last.month && first.year === last.year) return `${first.day} ${first.month} ${first.year}`;
  if (first.month === last.month && first.year === last.year) return `${first.day} – ${last.day} ${last.month} ${last.year}`;
  if (first.year === last.year) return `${first.day} ${first.month} – ${last.day} ${last.month} ${last.year}`;
  return `${first.day} ${first.month} ${first.year} – ${last.day} ${last.month} ${last.year}`;
}

function whenWhere(events: KitEvent[]): string | undefined {
  const first = events[0];
  if (!first) return undefined;
  const sameDay = events.every((e) => e.dayLabel === first.dayLabel);
  if (events.length > 1 && !sameDay) return `${COPY.several}, ${dateRange(events)}. ${COPY.severalDetails}`;
  const time = first.timeLabel.split(" – ")[0];
  const when = `${COPY.on} ${first.dayLabel}, ${COPY.at} ${time}`;
  const sentence = first.venueName ? `${COPY.comeTo} ${first.venueName} ${when}.` : `${COPY.come} ${when}.`;
  return events.length > 1 ? `${sentence} ${COPY.severalDetails}` : sentence;
}

/** "Kamla & Mohan Lal Joshi", "Neeraj and Deepa" — the first one or two hosts. */
function senderOf(names: string[]): string | undefined {
  if (names.length === 0) return undefined;
  if (names.length === 1) return names[0];
  const two = `${names[0]} and ${names[1]}`;
  return two.length <= 34 ? two : names[0];
}

export function toChitthiModel(site: ViewableSite): ChitthiModel {
  const kit = toKitModel(site);
  const colours = paletteFor(kit.palette);
  const words = kit.title.split(/\s+/).filter(Boolean);
  const random = seeded(hashString(`${kit.slug}:${kit.title}`));
  const tilt = (range: number) => Number(((random() * 2 - 1) * range).toFixed(2));

  const events: ChitthiEvent[] = kit.events.map((event) => ({ ...event, postmark: postmarkOf(event), tilt: tilt(9) - 6 }));
  const first = events[0];
  const place = first ? localities(first.address) : [];
  const pinMatch = (first?.address ?? "").match(/\b(\d{6})\b/);
  const hostNames = kit.hosts.map((h) => h.name.trim()).filter(Boolean);

  return {
    ...kit,
    palette: kit.palette && kit.palette in { inland: 1, aerogramme: 1, postcard: 1 } ? kit.palette : DEFAULT_PALETTE,
    colours,
    events,
    titleLongest: Math.max(4, ...words.map((w) => Array.from(w).length)),
    titleChars: Array.from(kit.title).length,
    invocationLang: scriptLang(kit.invocation),
    whenWhere: whenWhere(events),
    sender: kit.show("hosts") ? senderOf(hostNames) : undefined,
    senderPlace: place.length ? place.slice(-2).join(", ") : first?.venueName,
    pincode: pinMatch?.[1],
    postmark: first ? first.postmark : undefined,
    tilts: Array.from({ length: Math.max(8, kit.gallery.length + kit.story.length + 2) }, () => tilt(2.2)),
  };
}
