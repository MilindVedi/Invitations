import { toKitModel, type KitEvent, type KitModel } from "../kit/model";
import { hashString, seeded } from "../kit/random";
import type { ViewableSite } from "../kit/types";
import { paletteFor, type MilestonePalette } from "./config";

/**
 * The shared kit model plus what only Milestone draws: the age and the years
 * the counter rolls through, the honoree's name as lines, the story grouped
 * by decade and the album layout. Every guest-visible word and number still
 * comes from the site — an age is never made up.
 */

export interface CounterPlan {
  /**
   * "roll": a true odometer from the birth year to the event's year (we know
   * one of them from the content). "reset": no age or birth year anywhere,
   * so the drums spin up from 0000 and land on the event's year.
   */
  mode: "roll" | "reset";
  from: number;
  to: number;
}

export interface StoryMoment {
  title: string;
  date?: string;
  text?: string;
  photo?: string;
  /** "The 1960s" when this moment opens a new decade. */
  decade?: string;
}

export interface AlbumPrint {
  src: string;
  shape: "wide" | "tall";
  /** Degrees — each print is mounted a touch crooked, seeded per site. */
  tilt: number;
}

export interface MilestoneModel extends KitModel {
  palette: string;
  colours: MilestonePalette;
  /** The age being celebrated, when the content says it. */
  age?: number;
  /** The year they were born, when the content says it or the age implies it. */
  bornIn?: number;
  counter: CounterPlan;
  /** One line per person: usually one name, two for a couple's shared milestone. */
  names: string[];
  /** Characters in the longest single word of the names — sizes the name type. */
  longestWord: number;
  displayNames: string;
  invocationLang?: string;
  dateRange?: string;
  moments: StoryMoment[];
  prints: AlbumPrint[];
}

/** Milestones Indian families name rather than number — these words mean the age itself. */
const NAMED_AGES: [RegExp, number][] = [
  [/shash?t(i|y)\s*-?\s*(abda\s*)?(poo?rt(h)?i|purti)/i, 60],
  [/sath?a?bh?ishek(am|om)?/i, 80],
];

const NUMBER_WORDS: Record<string, number> = {
  fifty: 50, fiftieth: 50, sixty: 60, sixtieth: 60, seventy: 70, seventieth: 70,
  eighty: 80, eightieth: 80, ninety: 90, ninetieth: 90, hundred: 100, hundredth: 100,
  "seventy-five": 75, "seventy-fifth": 75, "seventy five": 75, "seventy fifth": 75,
};

function ageFrom(texts: (string | undefined)[]): number | undefined {
  for (const text of texts) {
    if (!text) continue;
    for (const match of text.matchAll(/\d+/g)) {
      const n = Number(match[0]);
      if (match[0].length <= 3 && n >= 1 && n <= 125) return n;
    }
  }
  for (const text of texts) {
    if (!text) continue;
    for (const [pattern, age] of NAMED_AGES) if (pattern.test(text)) return age;
    const word = text.toLowerCase().match(/\b(seventy[- ]fi(ve|fth)|fift(y|ieth)|sixt(y|ieth)|sevent(y|ieth)|eight(y|ieth)|ninet(y|ieth)|hundred(th)?)\b/);
    if (word && NUMBER_WORDS[word[0]]) return NUMBER_WORDS[word[0]];
  }
  return undefined;
}

function birthYearFrom(texts: (string | undefined)[], eventYear: number): number | undefined {
  const years = texts
    .flatMap((t) => (t ? [...t.matchAll(/\b(1[89]\d\d|20\d\d)\b/g)].map((m) => Number(m[1])) : []))
    .filter((y) => y >= 1880 && y < eventYear);
  return years.length ? Math.min(...years) : undefined;
}

function dateRange(events: KitEvent[]): string | undefined {
  const first = events[0]?.date;
  const last = events[events.length - 1]?.date;
  if (!first || !last) return undefined;
  if (first.day === last.day && first.month === last.month && first.year === last.year) return `${first.weekday}, ${first.day} ${first.month} ${first.year}`;
  if (first.month === last.month && first.year === last.year) return `${first.day} – ${last.day} ${last.month} ${last.year}`;
  if (first.year === last.year) return `${first.day} ${first.month} – ${last.day} ${last.month} ${last.year}`;
  return `${first.day} ${first.month} ${first.year} – ${last.day} ${last.month} ${last.year}`;
}

/** The venue for one event; for several, the locality every address shares ("Mylapore, Chennai"), else nothing. */
function placeLine(events: KitEvent[]): string | undefined {
  if (events.length === 0) return undefined;
  if (events.length === 1 || events.every((e) => e.venueName && e.venueName === events[0].venueName)) return events[0].venueName ?? events[0].address;
  const tails = events.map((e) => (e.address ?? "").split(",").map((part) => part.trim()).filter(Boolean));
  if (tails.some((t) => t.length === 0)) return undefined;
  const shared: string[] = [];
  for (let k = 1; k <= Math.min(...tails.map((t) => t.length)); k++) {
    const part = tails[0][tails[0].length - k];
    if (tails.every((t) => t[t.length - k].toLowerCase() === part.toLowerCase())) shared.unshift(part);
    else break;
  }
  return shared.length ? shared.slice(-2).join(", ") : undefined;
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
  return undefined;
}

function decades(story: KitModel["story"]): StoryMoment[] {
  let last: number | undefined;
  return story.map((moment) => {
    const year = moment.date?.match(/\b(1[89]\d\d|20\d\d)\b/)?.[1];
    if (!year) return moment;
    const decade = Math.floor(Number(year) / 10) * 10;
    if (decade === last) return moment;
    last = decade;
    return { ...moment, decade: `The ${decade}s` };
  });
}

/** Wide, tall, tall — like a page of an old album — and never a tall print left alone at the end. */
function album(photos: string[], seed: string): AlbumPrint[] {
  const random = seeded(hashString(seed));
  const prints: AlbumPrint[] = photos.map((src, i) => ({
    src,
    shape: i % 3 === 0 ? "wide" : "tall",
    tilt: Math.round((random() * 3.2 - 1.6) * 10) / 10,
  }));
  const lastPrint = prints[prints.length - 1];
  const beforeLast = prints[prints.length - 2];
  if (lastPrint && lastPrint.shape === "tall" && (!beforeLast || beforeLast.shape !== "tall")) lastPrint.shape = "wide";
  return prints;
}

export function toMilestoneModel(site: ViewableSite): MilestoneModel {
  const kit = toKitModel(site);
  const colours = paletteFor(kit.palette);
  const { hero } = site.content;

  const thisYear = Number(new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }).slice(0, 4));
  const eventYear = kit.events[0] ? Number(kit.events[0].date.year) : thisYear;
  const texts = [hero.milestone, hero.title, hero.subtitle];

  // Ages only from the milestone and the title: a subtitle is full of other numbers ("lunch at 12:30").
  const statedAge = ageFrom([hero.milestone, hero.title]);
  const statedBirth = birthYearFrom(texts, eventYear);
  const age = statedAge ?? (statedBirth ? eventYear - statedBirth : undefined);
  const bornIn = statedBirth ?? (statedAge ? eventYear - statedAge : undefined);
  const counter: CounterPlan =
    bornIn && bornIn < eventYear ? { mode: "roll", from: bornIn, to: eventYear } : { mode: "reset", from: 0, to: eventYear };

  const names = kit.pair ? [...kit.pair] : [kit.honorees[0] || kit.title];
  const longestWord = Math.max(5, ...names.flatMap((n) => n.split(/\s+/)).map((w) => Array.from(w).length));

  return {
    ...kit,
    palette: kit.palette ?? "van",
    colours,
    age,
    bornIn,
    counter,
    names,
    longestWord,
    displayNames: names.join(" & "),
    invocationLang: scriptLang(kit.invocation),
    countdown: kit.countdown ? { ...kit.countdown, label: kit.countdown.label.replace(/^the\s+/i, "") } : undefined,
    dateRange: dateRange(kit.events),
    placeLine: placeLine(kit.events),
    moments: decades(kit.story),
    prints: album(kit.gallery, kit.slug),
  };
}
