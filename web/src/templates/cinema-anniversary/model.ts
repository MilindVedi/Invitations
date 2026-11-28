import { toKitModel, type KitModel } from "../kit/model";
import { hashString } from "../kit/random";
import type { ViewableSite } from "../kit/types";
import { COPY } from "./config";

/**
 * The kit's reading of the site plus what Silver Screen draws on top: the
 * title-card lines, a ticket serial, the start time of each show.
 */
export interface CinemaModel extends KitModel {
  /** "Suresh & Lata", or the single honoree / title. */
  billing: string;
  /** "25 years of" for a plain number, the owner's own words otherwise; absent without a milestone. */
  milestoneLine?: string;
  /** Size step for the title card, from the longest name: long names set smaller. */
  nameScale: "lg" | "md" | "sm" | "xs";
  /** Printed on the ticket stub — stable per site. */
  ticketNumber: string;
  /** Edge code for each story clipping: "1A", "2A"… */
  edgeCodes: string[];
  /** Whether the invocation is in Devanagari (sets lang="hi"). */
  invocationHindi: boolean;
  /** "7:30 pm" — the start of each event, for the show-timings board. */
  showTimes: string[];
}

export function toCinemaModel(site: ViewableSite): CinemaModel {
  const kit = toKitModel(site);
  const names = kit.pair ?? (kit.honorees.length ? kit.honorees : [kit.title]);
  const billing = kit.pair ? `${kit.pair[0]} & ${kit.pair[1]}` : (kit.honorees[0] ?? kit.title);
  const longest = Math.max(...names.map((n) => Array.from(n).length));
  // One unbreakable word sets the floor: Limelight is wide, and the curtains take the sides.
  const longestWord = Math.max(...names.flatMap((n) => n.split(/\s+/)).map((w) => Array.from(w).length));
  const milestone = kit.milestone?.trim();

  return {
    ...kit,
    billing,
    milestoneLine: milestone ? (/^\d+$/.test(milestone) ? COPY.milestoneYears(milestone) : milestone) : undefined,
    nameScale: longestWord > 11 ? "xs" : longest > 14 ? "sm" : longest > 8 || longestWord > 7 ? "md" : "lg",
    ticketNumber: String(hashString(site.slug) % 1_000_000).padStart(6, "0"),
    edgeCodes: kit.story.map((_, i) => `${i + 1}A`),
    invocationHindi: /[\u0900-\u097F]/.test(kit.invocation ?? ""),
    showTimes: kit.events.map((e) => e.timeLabel.split(" – ")[0]),
  };
}
