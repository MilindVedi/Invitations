import { toKitModel, type KitModel } from "../kit/model";
import { hashString, seeded } from "../kit/random";
import type { ViewableSite } from "../kit/types";
import { CITIES, COPY, paletteFor, TIMING, type TaarePalette } from "./config";

/**
 * The shared kit model plus what only Taare draws: the star chart (a seeded
 * sky per site, the initials as a constellation, the date on the month ring),
 * the atlas-plate caption (city coordinates, plate number from the years) and
 * the moon phase for each story moment. Every guest-visible word still comes
 * from the site or config.ts.
 */

/* ------------------------------------------------------------ chart geometry */

/** Chart space: a 1000 × 1000 viewBox, centred on (500, 500). */
export const C = 500;
/** Radius of the star field; the degree and month rings sit outside it. */
export const FIELD_R = 400;

export interface FieldStar {
  x: number;
  y: number;
  r: number;
  /** "warm" stars take the rose colour, "bright" the star colour, the rest ink. */
  tone: "dim" | "bright" | "warm";
  /** Fade-in delay on page load, ms. */
  d: number;
}

export interface ChartStar {
  x: number;
  y: number;
  r: number;
  /** When the pen reaches it, ms after the tap. */
  d: number;
  hub: boolean;
}

export interface ChartSegment {
  x: number;
  y: number;
  len: number;
  angle: number;
  d: number;
}

export interface Constellation {
  stars: ChartStar[];
  segments: ChartSegment[];
  /** When the last line has landed, ms after the tap. */
  end: number;
  /** "M & K", or "a heart" when the initials can’t be drawn. */
  label: string;
}

type Glyph = { p: [number, number][]; e: [number, number][] };

const chain = (n: number, loop = false): [number, number][] => {
  const edges: [number, number][] = [];
  for (let i = 0; i < n - 1; i++) edges.push([i, i + 1]);
  if (loop) edges.push([n - 1, 0]);
  return edges;
};

/**
 * Capitals as constellations on a 4 × 6 grid: the stars sit where a pen would
 * turn, so a letter needs only four to eight of them.
 */
const LETTERS: Record<string, Glyph> = {
  A: { p: [[0, 6], [1, 3], [2, 0], [3, 3], [4, 6]], e: [...chain(5), [1, 3]] },
  B: { p: [[0, 6], [0, 3], [0, 0], [2.6, 0.3], [3.4, 1.6], [2.4, 3], [3.6, 4.4], [2.8, 5.8]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 1], [5, 6], [6, 7], [7, 0]] },
  C: { p: [[3.6, 0.8], [2, 0], [0.4, 1.4], [0, 3.4], [0.8, 5.4], [2.4, 6], [3.6, 5.2]], e: chain(7) },
  D: { p: [[0, 0], [0, 6], [2.4, 5.6], [3.8, 3.2], [2.6, 0.5]], e: chain(5, true) },
  E: { p: [[3.4, 0], [0, 0], [0, 3], [0, 6], [3.4, 6], [2.6, 3]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5]] },
  F: { p: [[3.4, 0], [0, 0], [0, 3], [0, 6], [2.6, 3]], e: [[0, 1], [1, 2], [2, 3], [2, 4]] },
  G: { p: [[3.6, 0.9], [2, 0], [0.3, 1.5], [0.2, 4.4], [1.8, 6], [3.6, 5], [3.6, 3.4], [2.2, 3.4]], e: chain(8) },
  H: { p: [[0, 0], [0, 3], [0, 6], [4, 0], [4, 3], [4, 6]], e: [[0, 1], [1, 2], [3, 4], [4, 5], [1, 4]] },
  I: { p: [[0.8, 0], [2, 0], [3.2, 0], [2, 3], [0.8, 6], [2, 6], [3.2, 6]], e: [[0, 1], [1, 2], [1, 3], [3, 5], [4, 5], [5, 6]] },
  J: { p: [[1.2, 0], [3.2, 0], [3, 4.4], [2, 6], [0.4, 5.2]], e: chain(5) },
  K: { p: [[0, 0], [0, 3.4], [0, 6], [3.6, 0], [1.5, 2.2], [3.8, 6]], e: [[0, 1], [1, 2], [1, 4], [4, 3], [4, 5]] },
  L: { p: [[0, 0], [0, 3], [0, 6], [3.4, 6]], e: chain(4) },
  M: { p: [[0, 6], [0.4, 0], [2, 3.6], [3.6, 0], [4, 6]], e: chain(5) },
  N: { p: [[0, 6], [0, 0], [2, 3], [4, 6], [4, 0]], e: chain(5) },
  O: { p: [[2, 0], [0.4, 1.2], [0, 3.2], [0.9, 5.4], [2.4, 6], [3.7, 4.6], [3.8, 2], [3, 0.4]], e: chain(8, true) },
  P: { p: [[0, 6], [0, 3.2], [0, 0], [2.6, 0.2], [3.6, 1.6], [2.6, 3.2]], e: [...chain(6), [5, 1]] },
  Q: { p: [[2, 0], [0.4, 1.2], [0, 3.2], [0.9, 5.4], [2.4, 6], [3.7, 4.6], [3.8, 2], [3, 0.4], [2.6, 4.4], [4.2, 6.2]], e: [...chain(8, true), [8, 9]] },
  R: { p: [[0, 6], [0, 3.2], [0, 0], [2.6, 0.2], [3.6, 1.6], [2.6, 3.2], [3.8, 6]], e: [...chain(6), [5, 1], [5, 6]] },
  S: { p: [[3.6, 0.8], [2, 0], [0.4, 1], [0.8, 2.6], [3, 3.4], [3.6, 5], [2, 6], [0.2, 5.2]], e: chain(8) },
  T: { p: [[0, 0], [2, 0], [4, 0], [2, 3], [2, 6]], e: [[0, 1], [1, 2], [1, 3], [3, 4]] },
  U: { p: [[0, 0], [0, 4], [1.2, 5.8], [2.8, 5.8], [4, 4], [4, 0]], e: chain(6) },
  V: { p: [[0, 0], [1, 3], [2, 6], [3, 3], [4, 0]], e: chain(5) },
  W: { p: [[0, 0], [1, 6], [2, 2.4], [3, 6], [4, 0]], e: chain(5) },
  X: { p: [[0, 0], [2, 3], [4, 6], [4, 0], [0, 6]], e: [[0, 1], [1, 2], [3, 1], [1, 4]] },
  Y: { p: [[0, 0], [2, 3], [4, 0], [2, 6]], e: [[0, 1], [2, 1], [1, 3]] },
  Z: { p: [[0, 0], [4, 0], [2, 3], [0, 6], [4, 6]], e: chain(5) },
};

const HEART: Glyph = {
  p: [[2, 1.3], [3, 0.2], [4, 1.2], [3.7, 3], [2, 5.4], [0.3, 3], [0, 1.2], [1, 0.2]],
  e: chain(8, true),
};

const GAP = 13;

function buildConstellation(initials: string[], seed: number): Constellation {
  const rand = seeded(seed ^ 0x5eed);
  const jitter = () => (rand() - 0.5) * 14;
  const latin = initials.length > 0 && initials.every((i) => /^[A-Z]$/.test(i));
  const glyphs: Glyph[] = latin ? initials.map((i) => LETTERS[i]) : [HEART];
  const pair = glyphs.length === 2;
  const s = pair ? 58 : latin ? 72 : 70;
  const w = 4 * s;
  const h = 6 * s;
  const gap = 120;
  const total = pair ? 2 * w + gap : w;
  const x0 = C - total / 2;
  const y0 = C - h / 2 + (pair ? 10 : 0);

  const placed = glyphs.map((g, gi) => {
    const ox = x0 + gi * (w + gap);
    return g.p.map(([gx, gy]) => ({ x: ox + gx * s + jitter(), y: y0 + gy * s + jitter() }));
  });

  type Pt = { x: number; y: number };
  const points: Pt[] = [];
  const index = new Map<Pt, number>();
  const add = (p: Pt) => {
    if (!index.has(p)) {
      index.set(p, points.length);
      points.push(p);
    }
    return index.get(p)!;
  };
  const order: [number, number][] = [];
  placed.forEach((pts, gi) => {
    if (gi === 1 && pair) {
      // The joining star: the brightest on the chart, between the two initials.
      const hub = { x: C + jitter() * 0.4, y: y0 + h * 0.3 };
      const nearest = (list: Pt[]) => list.reduce((a, b) => (Math.hypot(b.x - hub.x, b.y - hub.y) < Math.hypot(a.x - hub.x, a.y - hub.y) ? b : a));
      const hubIndex = add(hub);
      order.push([add(nearest(placed[0])), hubIndex]);
      order.push([hubIndex, add(nearest(pts))]);
    }
    glyphs[gi].e.forEach(([a, b]) => order.push([add(pts[a]), add(pts[b])]));
  });
  const hubIndex = pair ? points.findIndex((p) => !placed[0].includes(p) && !placed[1].includes(p)) : -1;

  const reached = new Map<number, number>();
  const segments: ChartSegment[] = order.map(([a, b], i) => {
    const pa = points[a];
    const pb = points[b];
    const d = TIMING.start + i * TIMING.step;
    if (!reached.has(a)) reached.set(a, d);
    if (!reached.has(b)) reached.set(b, d + TIMING.seg * 0.85);
    const dist = Math.hypot(pb.x - pa.x, pb.y - pa.y);
    const angle = (Math.atan2(pb.y - pa.y, pb.x - pa.x) * 180) / Math.PI;
    const ux = (pb.x - pa.x) / dist;
    const uy = (pb.y - pa.y) / dist;
    return { x: pa.x + ux * GAP, y: pa.y + uy * GAP, len: Math.max(0, dist - 2 * GAP), angle, d };
  });
  const end = TIMING.start + (order.length - 1) * TIMING.step + TIMING.seg;
  const stars: ChartStar[] = points.map((p, i) => ({
    x: p.x,
    y: p.y,
    r: i === hubIndex ? 9 : 4.5 + rand() * 2.5,
    d: i === hubIndex ? end + TIMING.flare : (reached.get(i) ?? TIMING.start),
    hub: i === hubIndex,
  }));

  return {
    stars,
    segments: segments.filter((seg) => seg.len > 6),
    end: end + TIMING.flare,
    label: latin ? initials.join(` ${COPY.and} `) : "a heart",
  };
}

function buildField(seed: number, avoid: { x: number; y: number }[]): FieldStar[] {
  const rand = seeded(seed);
  const stars: FieldStar[] = [];
  for (let i = 0; i < 190 && stars.length < 165; i++) {
    const a = rand() * Math.PI * 2;
    const rr = (FIELD_R - 8) * Math.sqrt(rand());
    const x = C + Math.cos(a) * rr;
    const y = C + Math.sin(a) * rr;
    const mag = rand();
    const toneRoll = rand();
    const d = Math.round(rand() * 900);
    if (avoid.some((p) => Math.hypot(p.x - x, p.y - y) < 22)) continue;
    const r = 0.8 + 2.6 * mag * mag * mag;
    stars.push({ x: +x.toFixed(1), y: +y.toFixed(1), r: +r.toFixed(2), tone: toneRoll < 0.08 ? "warm" : r > 2 ? "bright" : "dim", d });
  }
  return stars;
}

/** A 420px tile of faint stars for the page behind the sections, as a CSS url(). */
function fieldTile(seed: number, colour: string): string {
  const rand = seeded(seed ^ 0x7a11);
  const dots: string[] = [];
  for (let i = 0; i < 20; i++) {
    const r = 0.5 + rand() * rand() * 1.3;
    dots.push(`<circle cx="${(rand() * 420).toFixed(1)}" cy="${(rand() * 420).toFixed(1)}" r="${r.toFixed(2)}" fill-opacity="${(0.25 + rand() * 0.45).toFixed(2)}"/>`);
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="420" fill="${colour}">${dots.join("")}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/* ------------------------------------------------------------ the caption */

const ROMAN: [number, string][] = [
  [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"],
  [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
];

function roman(n: number): string {
  let out = "";
  for (const [value, numeral] of ROMAN) {
    while (n >= value) {
      out += numeral;
      n -= value;
    }
  }
  return out;
}

/** 26.9124 → "26° 55′ N". */
function dms(value: number, positive: string, negative: string): string {
  const abs = Math.abs(value);
  let deg = Math.floor(abs);
  let min = Math.round((abs - deg) * 60);
  if (min === 60) {
    deg += 1;
    min = 0;
  }
  return `${deg}° ${String(min).padStart(2, "0")}′ ${value >= 0 ? positive : negative}`;
}

/** The known city mentioned last in the text (addresses end with the city), or null. */
function findCity(text: string) {
  const hay = ` ${text.toLowerCase().replace(/[^a-z\s]/g, " ")} `;
  let best: { city: (typeof CITIES)[number]; at: number } | null = null;
  for (const city of CITIES) {
    for (const name of city.names) {
      const at = hay.lastIndexOf(` ${name} `);
      if (at >= 0 && (!best || at > best.at || (at === best.at && name.includes(" ")))) best = { city, at };
    }
  }
  return best?.city ?? null;
}

const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/* ------------------------------------------------------------ the moon */

/** The lit part of a waxing moon of radius r at (0,0), `k` lit from 0 (new) to 1 (full). */
export function moonPath(k: number, r: number): string {
  const rx = Math.abs(1 - 2 * k) * r;
  const sweep = k < 0.5 ? 0 : 1;
  return `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${rx.toFixed(2)} ${r} 0 0 ${sweep} 0 ${-r}Z`;
}

/* ------------------------------------------------------------ the model */

export interface TaareModel extends KitModel {
  palette: string;
  colours: TaarePalette;
  names: string[];
  longestWord: number;
  displayNames: string;
  field: FieldStar[];
  constellation: Constellation;
  /** Angle of the first event's date on the month ring, degrees clockwise from the top. */
  dateAngle?: number;
  plateLine: string;
  coords?: { lat: string; lon: string };
  epoch?: string;
  site?: string;
  /** Lit fraction per story moment: waxing to full at the last. */
  phases: number[];
  fieldTile: string;
}

export function toTaareModel(site: ViewableSite): TaareModel {
  const kit = toKitModel(site);
  const colours = paletteFor(kit.palette);
  const seed = hashString(`${kit.slug}:taare`);
  const names = kit.pair ? [...kit.pair] : [kit.title];
  const longestWord = Math.max(5, ...names.flatMap((n) => n.split(/\s+/)).map((w) => Array.from(w).length));

  const constellation = buildConstellation(kit.initials, seed);
  const field = buildField(seed, constellation.stars);

  const first = kit.events[0];
  const city = first ? findCity(`${first.venueName ?? ""} , ${first.address ?? ""}`) : null;
  const years = Number.parseInt(kit.milestone ?? "", 10);
  const plate = Number.isFinite(years) && years > 0 && years < 4000 ? `${COPY.plate} ${roman(years)}, ` : "";
  const plateLine = city ? `${plate}${plate ? COPY.skyOver : COPY.skyOverCap} ${city.label}` : plate ? `${plate}${COPY.skyOn.toLowerCase()}` : COPY.skyOn;

  let dateAngle: number | undefined;
  if (first) {
    const month = Number(first.date.monthNumber) - 1;
    const doy = MONTH_DAYS.slice(0, month).reduce((a, b) => a + b, 0) + Number(first.date.day) - 0.5;
    dateAngle = (doy / 365) * 360;
  }

  const n = kit.story.length;
  return {
    ...kit,
    palette: kit.palette ?? "midnight",
    colours,
    names,
    longestWord,
    displayNames: kit.pair ? `${kit.pair[0]} & ${kit.pair[1]}` : kit.title,
    field,
    constellation,
    dateAngle,
    plateLine,
    coords: city ? { lat: dms(city.lat, "N", "S"), lon: dms(city.lon, "E", "W") } : undefined,
    epoch: first ? `${first.date.day} ${first.date.month} ${first.date.year}, ${first.timeLabel.split(" – ")[0]}` : undefined,
    site: first?.venueName,
    phases: kit.story.map((_, i) => (n === 1 ? 1 : 0.18 + (0.82 * i) / (n - 1))),
    fieldTile: fieldTile(seed, colours.field),
    countdown: kit.countdown ? { ...kit.countdown, label: kit.countdown.label.replace(/^the\s+/i, "") } : undefined,
  };
}
