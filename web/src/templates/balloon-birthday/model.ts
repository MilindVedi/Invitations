import { toKitModel, type KitEvent, type KitModel } from "../kit/model";
import { hashString } from "../kit/random";
import type { ViewableSite } from "../kit/types";
import { COPY } from "./config";

/**
 * The kit model plus what Balloon Pop draws on top: who the party is for, the
 * hosts' line, and the detail tags hidden in the opening's balloons.
 */

export type PopKind = "date" | "time" | "place" | "dress" | "hosts";

export interface PopTag {
  kind: PopKind;
  /** Small line on the tag ("Sunday", "Starts at"). */
  label: string;
  /** The detail itself ("14 Dec", "4:00 pm"). */
  value: string;
  /** Read out when the balloon pops. */
  spoken: string;
  /** Long values (places) are set in text type, not display type. */
  long: boolean;
}

export interface BalloonModel extends KitModel {
  /** "Kiaan", "Aarav & Anaya" — or the whole title when no name could be read from it. */
  names: string;
  namesAreTitle: boolean;
  plural: boolean;
  /** "Neha & Arjun" — hosts, minus the birthday child. */
  hostNames?: string;
  first?: KitEvent;
  pops: PopTag[];
  /** Initial for the big balloon / badge when there is no age. */
  initial: string;
  /** Per-site seed for confetti and scatter. */
  seed: number;
}

export function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} & ${names[names.length - 1]}`;
}

/**
 * A font size that fits the longest word of `text` across `widthVw` of the
 * viewport, never larger than `maxVw`/`maxRem`. `em` is the display face's
 * average advance per character.
 */
export function fitSize(text: string, { maxVw, maxRem, widthVw = 84, em = 0.68 }: { maxVw: number; maxRem: number; widthVw?: number; em?: number }): string {
  const longest = Math.max(1, ...text.split(/\s+/).map((word) => Array.from(word).length));
  const fit = widthVw / (longest * em);
  const vw = Math.min(maxVw, fit);
  // The rem cap scales with the same ratio so desktop shrinks long words too.
  const rem = Math.min(maxRem, (maxRem * fit) / maxVw);
  return `min(${vw.toFixed(2)}vw, ${rem.toFixed(2)}rem)`;
}

export function toBalloonModel(site: ViewableSite): BalloonModel {
  const kit = toKitModel(site);
  const names = kit.honorees.length ? joinNames(kit.honorees) : kit.title;
  const namesAreTitle = names.trim() === kit.title.trim();
  const honoree = new Set(kit.honorees.map((n) => n.trim().toLowerCase()));
  const hosts = kit.family.filter((h) => !honoree.has(h.name.trim().toLowerCase()));
  const hostNames = hosts.length ? joinNames(hosts.map((h) => h.name)) : undefined;
  const first = kit.events[0];

  const candidates: PopTag[] = [];
  if (first) {
    candidates.push({
      kind: "date",
      label: first.date.weekday,
      value: `${first.date.day} ${first.date.monthShort}`,
      spoken: first.dayLabel,
      long: false,
    });
    const start = first.timeLabel.split(" – ")[0];
    candidates.push({ kind: "time", label: COPY.tagTime, value: start, spoken: `${COPY.tagTime} ${start}`, long: false });
    const place = first.venueName ?? first.address;
    if (place) candidates.push({ kind: "place", label: COPY.tagPlace, value: place, spoken: `${COPY.tagPlace} ${place}`, long: true });
    if (first.dressCode) candidates.push({ kind: "dress", label: COPY.tagDress, value: first.dressCode, spoken: `${COPY.tagDress} ${first.dressCode}`, long: true });
  }
  if (hostNames && kit.show("hosts")) candidates.push({ kind: "hosts", label: COPY.tagHosts, value: hostNames, spoken: `${COPY.tagHosts} ${hostNames}`, long: true });

  return {
    ...kit,
    names,
    namesAreTitle,
    plural: kit.honorees.length > 1,
    hostNames,
    first,
    pops: candidates.slice(0, 3),
    initial: kit.initials[0] ?? (Array.from(names.trim())[0] ?? "").toLocaleUpperCase("en-IN"),
    seed: hashString(site.slug + kit.title),
  };
}
