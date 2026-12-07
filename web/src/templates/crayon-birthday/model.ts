import { toKitModel, type KitModel } from "../kit/model";
import { hashString } from "../kit/random";
import type { ViewableSite } from "../kit/types";
import { paletteFor, type CrayonBox } from "./config";

/**
 * The shared kit model plus what only Crayon needs: whose name the child
 * writes, the age to write huge (only when the owner gave one — a title
 * number or hero.milestone — never guessed), and the one-line details under
 * the picture. Every guest-visible word still comes from the site.
 */
export interface CrayonModel extends KitModel {
  palette: string;
  box: CrayonBox;
  /** One name, or two for twins / siblings sharing a party. */
  names: string[];
  /** "Aarav" or "Aarav & Anaya" — alt text, the cover label, the sign-off. */
  displayName: string;
  /** Digits only ("5"); undefined when the owner gave no age. */
  age?: string;
  verb: "IS" | "ARE";
  seed: number;
  /** Under the picture: day, time, place of the first event. */
  when?: string;
  time?: string;
  where?: string;
}

export function toCrayonModel(site: ViewableSite): CrayonModel {
  const kit = toKitModel(site);
  // "Aanya & Vihaan turn 7" → the kit's pair keeps " turn 7" on the second name; the picture writes the age itself.
  const clean = (name: string) => name.split(/\s+(?:turns?|is|are)\b|[’']s\b|[!,:]/i)[0]?.trim() || name;
  const names = kit.pair ? kit.pair.map(clean) : [clean(kit.honorees[0] || kit.title)];
  const age = kit.milestone?.match(/^\d{1,2}(?!\d)/)?.[0];
  const first = kit.events[0];

  return {
    ...kit,
    palette: kit.palette ?? "classic",
    box: paletteFor(kit.palette),
    names,
    displayName: names.join(" & "),
    age: age && Number(age) > 0 ? String(Number(age)) : undefined,
    verb: kit.pair ? "ARE" : "IS",
    seed: hashString(`${kit.slug}:${names.join("&")}`),
    countdown: kit.countdown ? { ...kit.countdown, label: kit.countdown.label.replace(/^the\s+/i, "") } : undefined,
    when: first?.dayLabel,
    time: first?.timeLabel,
    where: first ? [first.venueName, first.address].filter(Boolean).join(", ") || undefined : undefined,
  };
}

/**
 * Gaegu has no curly apostrophe or quotes, and the fallback glyph sits a word
 * apart ("Aarav’ s"). Owner text set in the hand font gets straight ones.
 */
export function forHand(text: string): string {
  return text.replace(/[’‘]/g, "'").replace(/[“”]/g, '"');
}
