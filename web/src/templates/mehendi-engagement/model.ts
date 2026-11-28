import { toKitModel, type KitEvent, type KitModel } from "../kit/model";
import { hashString, seeded } from "../kit/random";
import type { ViewableSite } from "../kit/types";
import { COPY } from "./config";

/**
 * The kit's reading of the site plus what Mehendi draws on top of it: where
 * the initials hide in the petal ring, how large the names can be set, and
 * the "A for Arjun" line shown once they are found.
 */

export const PETALS = 12;

export interface HiddenInitial {
  letter: string;
  name: string;
  /** Petal index (0 = 12 o'clock, clockwise). */
  petal: number;
}

export interface MehendiModel extends KitModel {
  /** The names to set large: the pair, or the single honoree / title. */
  names: string[];
  hidden: HiddenInitial[];
  /** 1 for short names, smaller for long ones. */
  nameScale: number;
  foundLine?: string;
  /** "the Ring Ceremony" — the countdown's target, with an article only when it reads well. */
  untilLabel?: string;
  countdownEvent?: KitEvent;
  invocationLang?: string;
}

const DEVANAGARI = /[ऀ-ॿ]/;

function hidingPlaces(seed: number, count: number): number[] {
  const r = seeded(seed);
  const first = Math.floor(r() * PETALS);
  if (count < 2) return [first];
  // Never neighbours: four to eight petals apart, so the guest has to look around the ring.
  return [first, (first + 4 + Math.floor(r() * 5)) % PETALS];
}

export function toMehendiModel(site: ViewableSite): MehendiModel {
  const kit = toKitModel(site);
  const names = kit.pair ? [...kit.pair] : [kit.honorees[0] ?? kit.title].filter(Boolean);
  const longest = Math.max(0, ...names.map((n) => Array.from(n).length));
  const nameScale = longest <= 7 ? 1 : longest <= 10 ? 0.84 : longest <= 14 ? 0.68 : longest <= 20 ? 0.56 : 0.46;

  const letters = kit.initials.slice(0, 2);
  const places = hidingPlaces(hashString(`${site.slug}|${names.join("|")}`), letters.length);
  const hidden = letters.map((letter, i) => ({ letter, name: names[i] ?? letter, petal: places[i] }));
  const foundLine = hidden.length ? hidden.map((h) => `${h.letter} ${COPY.findFor} ${h.name}`).join(", ") : undefined;

  const countdownEvent = kit.countdown ? kit.events.find((e) => e.startsAt === kit.countdown!.target) : undefined;
  const label = kit.countdown?.label;
  const untilLabel = label ? (/^(the|a|an|our|my)\s/i.test(label) ? label : `the ${label}`) : undefined;

  return {
    ...kit,
    names,
    hidden,
    nameScale,
    foundLine,
    untilLabel,
    countdownEvent,
    invocationLang: kit.invocation && DEVANAGARI.test(kit.invocation) ? "hi" : undefined,
  };
}
