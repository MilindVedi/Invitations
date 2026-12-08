import { initialOf, splitPair } from "../kit/format";
import { toKitModel, type KitModel } from "../kit/model";
import type { ViewableSite } from "../kit/types";
import { COPY, paletteFor, type PatangPalette } from "./config";

/**
 * The kit model plus what Patang derives for itself: who is inviting (the
 * line above the title), what is painted on the kite, how large the title
 * may be set, and the language of any non-Latin text.
 */
export interface PatangModel extends KitModel {
  palette: string;
  colours: PatangPalette;
  /** "Nirav & Hetal Desai invite you to" — or a plain invitation line. */
  inviteLine: string;
  /** Short host names for the sign-off. */
  hostNames?: string;
  /** Painted on the kite: the hosts' initials ("N&H" for "Nirav & Hetal Desai"), else the title's first letter. */
  kiteLetters: string[];
  /** Characters in the title's longest word — sizes the display type to fit. */
  longestWord: number;
  /** Title length step: long titles get a smaller ceiling. */
  titleSize: "xl" | "lg" | "md";
}

/** BCP-47 tag for text that is not in Latin script. */
export function langOf(text: string | undefined): string | undefined {
  if (!text) return undefined;
  if (/[઀-૿]/.test(text)) return "gu";
  if (/[ऀ-ॿ]/.test(text)) return "hi";
  if (/[஀-௿]/.test(text)) return "ta";
  if (/[ഀ-ൿ]/.test(text)) return "ml";
  return undefined;
}

/**
 * The hosts' initials: both of a couple written as one host ("Nirav & Hetal
 * Desai" → N, H), else the first two hosts, else the one host. Undefined when
 * there are no hosts.
 */
function hostInitials(names: string[]): string[] | undefined {
  if (names.length === 0) return undefined;
  const pair = splitPair(names[0]);
  if (pair) return [initialOf(pair[0]), initialOf(pair[1])];
  return names.slice(0, 2).map(initialOf);
}

export function toPatangModel(site: ViewableSite): PatangModel {
  const kit = toKitModel(site);

  const names = kit.hosts.map((h) => h.name.trim()).filter(Boolean);
  let inviteNames: string | undefined;
  if (names.length === 1) inviteNames = names[0];
  else if (names.length > 1) {
    const joined = `${names.slice(0, -1).join(", ")} ${COPY.and} ${names[names.length - 1]}`;
    inviteNames = joined.length <= 34 ? joined : names[0];
  }
  const plural = inviteNames ? /\s(&|and)\s|,|s[’']$/i.test(inviteNames) : false;
  const inviteLine = kit.show("hosts") && inviteNames ? `${inviteNames} ${plural ? COPY.inviteMany : COPY.inviteOne}` : COPY.invitedPlain;

  const words = kit.title.split(/\s+/).filter(Boolean);
  const longestWord = Math.max(4, ...words.map((w) => Array.from(w).length));
  const total = Array.from(kit.title).length;
  const titleSize = total <= 22 ? "xl" : total <= 44 ? "lg" : "md";

  const kiteLetters = hostInitials(names) ?? [initialOf(kit.title)].filter(Boolean);

  return {
    ...kit,
    palette: kit.palette ?? "uttarayan",
    colours: paletteFor(kit.palette),
    inviteLine,
    hostNames: names.length ? (names.length === 1 ? names[0] : names.slice(0, 2).join(` ${COPY.and} `)) : undefined,
    kiteLetters,
    longestWord,
    titleSize,
  };
}
