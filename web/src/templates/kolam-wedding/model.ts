import { toKitModel, type KitEvent, type KitModel, type KitPerson } from "../kit/model";
import type { ViewableSite } from "../kit/types";
import { COPY } from "./config";

/**
 * The kit's reading of the site, plus what Kolam draws differently: the
 * Tamil-invitation "son of / daughter of" families, the muhurtham set apart,
 * and lang tags for lines written in Tamil or Malayalam script.
 */

export interface Side {
  name: string;
  relation: string;
  parents: string[];
}

export interface KolamModel extends KitModel {
  /** "Aravind & Meenakshi" or the title. */
  namesLine: string;
  /** Groom and bride with their parents, when the hosts say who is whose. */
  sides: Side[] | null;
  /** Families not placed beside the couple (all of them when sides is null). */
  otherFamilies: KitPerson[];
  /** The muhurtham, if one of the events is it. */
  muhurtham?: KitEvent;
}

/** "7:30 am – 9:00 am" → "7:30 – 9:00 am" when both ends share am/pm. */
export function compactTime(label: string): string {
  const m = /^(.+) (am|pm) – (.+) (am|pm)$/.exec(label);
  return m && m[2] === m[4] ? `${m[1]} – ${m[3]} ${m[2]}` : label;
}

const TAMIL = /[஀-௿]/;
const MALAYALAM = /[ഀ-ൿ]/;

/** lang attribute for a line in Tamil or Malayalam script; undefined for everything else. */
export function langOf(text: string | undefined): "ta" | "ml" | undefined {
  if (!text) return undefined;
  if (TAMIL.test(text)) return "ta";
  if (MALAYALAM.test(text)) return "ml";
  return undefined;
}

const GROOM = /\bgroom\b/i;
const BRIDE = /\bbride\b/i;
const PARENT = /parent|mother|father|family|amma|appa/i;

function buildSides(site: ViewableSite, model: KitModel): { sides: Side[] | null; other: KitPerson[] } {
  const hosts = site.content.hosts;
  const groom = hosts.find((h) => h.role && GROOM.test(h.role) && !PARENT.test(h.role));
  const bride = hosts.find((h) => h.role && BRIDE.test(h.role) && !PARENT.test(h.role));
  if (!groom || !bride || !model.pair) return { sides: null, other: model.family };

  const used = new Set<string>();
  const parentsOf = (pattern: RegExp) =>
    model.family
      .filter((f) => f.role && pattern.test(f.role) && PARENT.test(f.role))
      .map((f) => {
        used.add(f.name);
        // "Parents of the groom, Kumbakonam" — keep the place, as printed invitations do.
        const place = f.role?.split(",").slice(1).join(",").trim();
        return place ? `${f.name}, ${place}` : f.name;
      });
  const groomParents = parentsOf(GROOM);
  const brideParents = parentsOf(BRIDE);
  if (groomParents.length === 0 && brideParents.length === 0) return { sides: null, other: model.family };

  return {
    sides: [
      { name: groom.name, relation: COPY.sonOf, parents: groomParents },
      { name: bride.name, relation: COPY.daughterOf, parents: brideParents },
    ],
    other: model.family.filter((f) => !used.has(f.name)),
  };
}

export function toKolamModel(site: ViewableSite, now: Date = new Date()): KolamModel {
  const kit = toKitModel(site, now);
  const { sides, other } = buildSides(site, kit);
  const muhurtham = kit.events.find((e) => /muhur/i.test(e.name));
  const countdown =
    muhurtham && Date.parse(muhurtham.startsAt) > now.getTime() ? { target: muhurtham.startsAt, label: muhurtham.name } : kit.countdown;

  return {
    ...kit,
    namesLine: kit.pair ? `${kit.pair[0]} & ${kit.pair[1]}` : kit.title,
    sides,
    otherFamilies: other,
    muhurtham,
    countdown: countdown ? { ...countdown, label: countdown.label.replace(/^the\s+/i, "") } : undefined,
  };
}
