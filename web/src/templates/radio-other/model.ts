import { toKitModel, type KitModel } from "../kit/model";
import { hashString, seeded } from "../kit/random";
import type { ViewableSite } from "../kit/types";
import { COPY, DIAL } from "./config";

/**
 * The kit model plus what Akashvani derives for itself: the "who is inviting
 * you" line, the title's size step, the owner's station on the dial and where
 * the needle comes to rest. Every guest-visible word still comes from the site.
 */
export interface RadioModel extends KitModel {
  /** "Sudha & Kiran Rao invite you to" — or a plain invitation line. */
  inviteLine: string;
  /** Short host names for sign-offs. */
  hostNames?: string;
  titleSize: "xl" | "lg" | "md" | "sm";
  /** BCP-47 tag for the invocation when it is not in Latin script. */
  invocationLang?: string;
  /** Printed on the dial where the needle settles: the first event's name when it fits. */
  station: string;
  /** Where the needle rests, 0–1 across the dial. */
  rest: number;
  /** The printed names, with their positions (0–1). */
  dialTop: { name: string; at: number }[];
  dialBottom: { name: string; at: number }[];
}

function scriptLang(text: string | undefined): string | undefined {
  if (!text) return undefined;
  if (/[ऀ-ॿ]/.test(text)) return "hi";
  if (/[஀-௿]/.test(text)) return "ta";
  if (/[ఀ-౿]/.test(text)) return "te";
  if (/[ಀ-೿]/.test(text)) return "kn";
  if (/[ഀ-ൿ]/.test(text)) return "ml";
  if (/[ঀ-৿]/.test(text)) return "bn";
  if (/[઀-૿]/.test(text)) return "gu";
  if (/[਀-੿]/.test(text)) return "pa";
  if (/[؀-ۿ]/.test(text)) return "ur";
  return undefined;
}

const spread = (names: readonly string[], from: number, to: number) =>
  names.map((name, i) => ({ name, at: from + ((to - from) * i) / Math.max(1, names.length - 1) }));

export function toRadioModel(site: ViewableSite): RadioModel {
  const kit = toKitModel(site);

  const names = kit.hosts.map((h) => h.name.trim()).filter(Boolean);
  let inviteNames: string | undefined;
  if (names.length === 1) inviteNames = names[0];
  else if (names.length > 1) {
    const joined = `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
    inviteNames = joined.length <= 34 ? joined : names[0];
  }
  const plural = inviteNames ? /\s(&|and)\s|s[’']$|,/i.test(inviteNames) : false;
  const inviteLine = kit.show("hosts") && inviteNames ? `${inviteNames} ${plural ? COPY.inviteMany : COPY.inviteOne}` : COPY.invitedPlain;

  const words = kit.title.split(/\s+/);
  const longest = Math.max(...words.map((w) => Array.from(w).length));
  const total = Array.from(kit.title).length;
  const titleSize = longest <= 9 && total <= 24 ? "xl" : longest <= 12 && total <= 40 ? "lg" : longest <= 15 && total <= 64 ? "md" : "sm";

  const candidates = [kit.events[0]?.name, kit.title].map((s) => s?.trim()).filter((s): s is string => Boolean(s));
  const station = candidates.find((s) => Array.from(s).length <= 15) ?? COPY.stationFallback;

  const random = seeded(hashString(`${kit.slug}:${kit.title}`));
  const rest = Math.round((DIAL.restMin + random() * (DIAL.restMax - DIAL.restMin)) * 1000) / 1000;

  return {
    ...kit,
    inviteLine,
    hostNames: names.length ? (names.length === 1 ? names[0] : names.slice(0, 2).join(" and ")) : undefined,
    titleSize,
    invocationLang: scriptLang(kit.invocation),
    station,
    rest,
    dialTop: spread(DIAL.top, 0.04, 0.96).filter((s) => Math.abs(s.at - rest) > DIAL.clearance),
    dialBottom: spread(DIAL.bottom, 0.06, 0.94),
  };
}
