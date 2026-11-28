import { toKitModel, type KitModel } from "../kit/model";
import { hashString, seeded } from "../kit/random";
import type { ViewableSite } from "../kit/types";
import { COPY } from "./config";

/**
 * The kit's reading of the site plus what Neon Night draws on top: the words
 * bent into the sign and how big they can be, the story heading, and the
 * small per-site scatter (poster tilt, print angles).
 */
export interface NeonModel extends KitModel {
  /** What the sign says — the name, broken into at most two lines. */
  signLines: string[];
  /** Name size in cqi of the backboard. */
  nameSize: number;
  /** Milestone size in cqi of the backboard (double-line numerals). */
  milestoneSize: number;
  storyHeading: string;
  invocationLang?: string;
  /** Deterministic tilts, in degrees. */
  tilts: (salt: string, range: number) => number;
}

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

function words(n: number): string {
  if (n < 20) return WORDS[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? `-${WORDS[n % 10]}` : "");
  if (n === 100) return "a hundred";
  return String(n);
}

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "Thirty years in three chapters" when the milestone is a plain age; otherwise the template's own line. */
export function storyHeadingFor(milestone: string | undefined, chapters: number): string {
  const years = milestone && /^\d{1,3}$/.test(milestone) ? Number(milestone) : NaN;
  if (!Number.isFinite(years) || years < 2 || years > 100 || chapters < 2 || chapters > 19) return COPY.storyFallback;
  return `${capital(words(years))} years in ${words(chapters)} chapters`;
}

/** The name as the sign spells it: "Rhea turns 30" → "Rhea", "Kabir's 40th" → "Kabir". */
export function signNameFor(title: string, honorees: string[], milestone?: string): string {
  let name = title.split(/\s+(?:turns|turn|is|are)\b|[’']s\b|[!,:]/i)[0]?.trim() ?? "";
  if (milestone) name = name.replace(new RegExp(`\\s*\\b${milestone.replace(/[^\w]/g, "")}(st|nd|rd|th)?$`, "i"), "").trim();
  return name || honorees.join(" & ") || title.trim();
}

/** One line, or two balanced at a space when the name is long. */
export function breakName(name: string): string[] {
  if (name.length <= 11 || !name.includes(" ")) return [name];
  let best: string[] = [name];
  let bestLongest = name.length;
  for (let i = 0; i < name.length; i++) {
    if (name[i] !== " ") continue;
    const parts = [name.slice(0, i).trim(), name.slice(i + 1).trim()];
    const longest = Math.max(parts[0].length, parts[1].length);
    if (longest < bestLongest) {
      best = parts;
      bestLongest = longest;
    }
  }
  return best;
}

const SCRIPTS: [RegExp, string][] = [
  [/[ऀ-ॿ]/, "hi"],
  [/[ঀ-৿]/, "bn"],
  [/[਀-੿]/, "pa"],
  [/[઀-૿]/, "gu"],
  [/[஀-௿]/, "ta"],
  [/[ఀ-౿]/, "te"],
  [/[ಀ-೿]/, "kn"],
  [/[ഀ-ൿ]/, "ml"],
];

export function toNeonModel(site: ViewableSite): NeonModel {
  const kit = toKitModel(site);
  const name = signNameFor(kit.title, kit.honorees, kit.milestone);
  const signLines = breakName(name);
  const longest = Math.max(...signLines.map((l) => Array.from(l).length), 1);
  const hasNumber = Boolean(kit.milestone);
  // Tilt Neon averages ~0.5em a character; keep the line inside ~84% of the board.
  const nameSize = Math.min(hasNumber ? 21 : 26, 84 / (longest * 0.52));
  const digits = Array.from(kit.milestone ?? "").length || 1;
  const milestoneSize = Math.min(66, 84 / (digits * 0.6));
  const seed = hashString(site.slug + kit.title);

  return {
    ...kit,
    signLines,
    nameSize: Math.round(nameSize * 10) / 10,
    milestoneSize: Math.round(milestoneSize * 10) / 10,
    storyHeading: storyHeadingFor(kit.milestone, kit.story.length),
    invocationLang: kit.invocation ? SCRIPTS.find(([re]) => re.test(kit.invocation!))?.[1] : undefined,
    tilts: (salt, range) => {
      const r = seeded(seed ^ hashString(salt))();
      return Math.round((r * 2 - 1) * range * 10) / 10;
    },
  };
}
