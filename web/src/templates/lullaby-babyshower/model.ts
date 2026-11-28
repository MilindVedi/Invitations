import { toKitModel, type KitEvent, type KitModel } from "../kit/model";
import { TIME_ZONE } from "../kit/format";
import type { ViewableSite } from "../kit/types";

/**
 * The kit model plus what Lullaby draws on top: whether an event is in the
 * day or the evening (a felt sun or moon by its time), how to name the
 * honourees in one line, and which lines are in Devanagari.
 */
export interface LullabyEvent extends KitEvent {
  daytime: boolean;
}

export interface LullabyModel extends Omit<KitModel, "events"> {
  events: LullabyEvent[];
  /** "Riya & Karan", or the title for a single honouree. */
  names: string;
  invocationLang?: string;
}

const hourFormat = new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, hour: "2-digit", hourCycle: "h23" });

/** A guess at the language of a short line from its script — for lang attributes. */
export function langOf(text: string | undefined): string | undefined {
  if (!text) return undefined;
  if (/[ऀ-ॿ]/.test(text)) return "hi";
  if (/[ঀ-৿]/.test(text)) return "bn";
  if (/[਀-੿]/.test(text)) return "pa";
  if (/[઀-૿]/.test(text)) return "gu";
  if (/[஀-௿]/.test(text)) return "ta";
  if (/[ఀ-౿]/.test(text)) return "te";
  if (/[ಀ-೿]/.test(text)) return "kn";
  if (/[ഀ-ൿ]/.test(text)) return "ml";
  return undefined;
}

export function toLullabyModel(site: ViewableSite): LullabyModel {
  const kit = toKitModel(site);
  return {
    ...kit,
    events: kit.events.map((event) => {
      const hour = Number(hourFormat.format(new Date(event.startsAt)));
      return { ...event, daytime: hour >= 6 && hour < 17 };
    }),
    names: kit.pair ? `${kit.pair[0]} & ${kit.pair[1]}` : kit.title,
    invocationLang: langOf(kit.invocation),
  };
}
