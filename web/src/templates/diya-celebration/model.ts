import { toKitModel, type KitModel } from "../kit/model";
import type { ViewableSite } from "../kit/types";
import { COPY } from "./config";

/**
 * The kit model plus what Diya derives for itself: the hero's lines (each one
 * comes into the light with a lamp), the title's size step, and the "who is
 * inviting you" line.
 */
export interface DiyaModel extends KitModel {
  /** "Vikram & Anjali Kapoor invite you to" — or a plain invitation line. */
  inviteLine: string;
  /** Short host names for sign-offs. */
  hostNames?: string;
  titleSize: "xl" | "lg" | "md";
  /** Whether the invocation is in Devanagari (for lang="hi"). */
  invocationHindi: boolean;
}

const DEVANAGARI = /[ऀ-ॿ]/;

export function toDiyaModel(site: ViewableSite): DiyaModel {
  const kit = toKitModel(site);
  const names = kit.hosts.map((h) => h.name.trim()).filter(Boolean);
  let inviteNames: string | undefined;
  if (names.length === 1) inviteNames = names[0];
  else if (names.length > 1) {
    const joined = `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
    inviteNames = joined.length <= 30 ? joined : names[0];
  }
  const plural = inviteNames ? /\s(&|and)\s|s[’']$/i.test(inviteNames) : false;
  const showHosts = kit.show("hosts") && inviteNames;
  const inviteLine = showHosts ? `${inviteNames} ${plural ? COPY.inviteMany : COPY.inviteOne}` : COPY.invitedPlain;

  const words = kit.title.split(/\s+/);
  const longest = Math.max(...words.map((w) => Array.from(w).length));
  const total = Array.from(kit.title).length;
  const titleSize = longest <= 9 && total <= 28 ? "xl" : longest <= 12 && total <= 48 ? "lg" : "md";

  return {
    ...kit,
    inviteLine,
    hostNames: names.length ? (names.length === 1 ? names[0] : names.slice(0, 2).join(" and ")) : undefined,
    titleSize,
    invocationHindi: kit.invocation ? DEVANAGARI.test(kit.invocation) : false,
  };
}
