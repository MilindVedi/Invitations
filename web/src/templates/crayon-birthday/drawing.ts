import { seeded } from "../kit/random";
import type { CrayonBox } from "./config";
import { TIMING } from "./config";
import { FALLBACK_W, glyphFor, LETTER_GAP, SPACE, STAR } from "./letters";

/**
 * Composes the child's picture: a pure function from the names, the age and
 * the crayon box to a list of strokes with their colours and timings. Nothing
 * here touches the DOM, so the server and the browser draw exactly the same
 * picture (randomness is seeded per site).
 *
 * The picture, top to bottom, on a sheet 360 units wide:
 *   a scribbled strip of sky and a sun in the corner,
 *   the name in wobbly capitals, one crayon per letter,
 *   "IS 5!" with the age huge (or a big star when there is no age),
 *   the birthday child as a stick figure in a party hat, a cake with one
 *   candle per year, a flower, and a row of grass.
 */

export const SHEET_W = 360;

export interface Stroke {
  d: string;
  color: string;
  /** Stroke width in the stroke's own units (after `transform`). */
  width: number;
  delay: number;
  dur: number;
  transform?: string;
  /** Colouring-in: lighter, so outlines stay on top. */
  fill?: boolean;
}

/** A letter the crayon alphabet can't draw, written in the hand font instead. */
export interface HandLetter {
  char: string;
  x: number;
  y: number;
  size: number;
  color: string;
  delay: number;
  rotate: number;
}

export interface Drawing {
  width: number;
  height: number;
  strokes: Stroke[];
  letters: HandLetter[];
  /** When the last stroke finishes, ms after the cover lifts. */
  end: number;
}

export type Pt = [number, number];
type Rng = () => number;
type Plain = Omit<Stroke, "delay" | "dur">;

const f = (n: number) => Math.round(n * 10) / 10;

/** A smooth path through points (quadratic curves through the midpoints) — a hand's line, not a polygon. */
export function smooth(points: Pt[]): string {
  if (points.length < 3) return line(points);
  let d = `M${f(points[0][0])} ${f(points[0][1])}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const [nx, ny] = points[i + 1];
    d += ` Q${f(x)} ${f(y)} ${f((x + nx) / 2)} ${f((y + ny) / 2)}`;
  }
  const last = points[points.length - 1];
  return `${d} L${f(last[0])} ${f(last[1])}`;
}

export function line(points: Pt[]): string {
  return `M${points.map((p) => `${f(p[0])} ${f(p[1])}`).join(" L")}`;
}

/** A circle the way a child draws one: a little lopsided, and the end runs past the start. */
export function wobblyCircle(cx: number, cy: number, r: number, rnd: Rng, overrun = 0.35): string {
  const start = rnd() * Math.PI * 2;
  const steps = 18;
  const pts: Pt[] = [];
  const squash = 0.94 + rnd() * 0.1;
  for (let i = 0; i <= steps; i++) {
    const a = start + (i / steps) * (Math.PI * 2 + overrun);
    const rr = r * (0.96 + rnd() * 0.08);
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * squash]);
  }
  return smooth(pts);
}

/** Back-and-forth colouring-in between two edges, left to right. */
export function scribble(x0: number, x1: number, top: (x: number) => number, bottom: (x: number) => number, step: number, rnd: Rng): string {
  const pts: Pt[] = [];
  let up = true;
  for (let x = x0; x <= x1; x += step * (0.8 + rnd() * 0.4)) {
    const t = top(x);
    const b = bottom(x);
    if (b - t < 1) continue;
    pts.push([x + (rnd() - 0.5) * 2, up ? t + rnd() * 2 : b - rnd() * 2]);
    up = !up;
  }
  return line(pts.length > 1 ? pts : [[x0, top(x0)], [x1, bottom(x1)]]);
}

/** Spreads strokes across a time window; consecutive strokes overlap a little, like a quick hand. */
function pace(items: Plain[], [start, end]: readonly [number, number], min = 110): Stroke[] {
  const n = Math.max(1, items.length);
  const slot = (end - start) / n;
  return items.map((s, i) => ({ ...s, delay: Math.round(start + i * slot), dur: Math.round(Math.max(min, slot * 1.15)) }));
}

/* --------------------------------------------------------------- writing */

interface Laid {
  char: string;
  x: number;
  w: number;
}

function layLine(text: string): { glyphs: Laid[]; width: number } {
  const glyphs: Laid[] = [];
  let x = 0;
  for (const char of Array.from(text)) {
    if (/\s/.test(char)) {
      x += SPACE;
      continue;
    }
    const w = glyphFor(char)?.w ?? FALLBACK_W;
    if (glyphs.length) x += LETTER_GAP;
    glyphs.push({ char, x, w });
    x += w;
  }
  return { glyphs, width: x };
}

/** Words packed into at most three lines of about ten letters — a name is never broken mid-word. */
export function nameLines(names: string[]): string[] {
  if (names.length === 2) return [names[0], `& ${names[1]}`];
  const words = (names[0] ?? "").trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  for (const word of words) {
    const last = lines[lines.length - 1];
    if (last && Array.from(`${last} ${word}`).length <= 10) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  if (lines.length > 3) return [...lines.slice(0, 2), lines.slice(2).join(" ")];
  return lines;
}

interface Written {
  strokes: Plain[];
  letters: Omit<HandLetter, "delay">[];
}

/** Writes a line with its top-left at (x, y), `s` sheet units per glyph unit, every letter a little askew. */
function write(text: string, x: number, y: number, s: number, colors: string[], weight: number, rnd: Rng, wobble = 1): Written {
  const out: Written = { strokes: [], letters: [] };
  layLine(text).glyphs.forEach((g, i) => {
    const color = colors[i % colors.length];
    const rot = (rnd() - 0.5) * 12 * wobble;
    const k = 1 + (rnd() - 0.5) * 0.14 * wobble;
    const dy = (rnd() - 0.5) * 0.12 * 14 * s * wobble;
    const cx = x + g.x * s + (g.w * s) / 2;
    const cy = y + 7 * s + dy;
    const glyph = glyphFor(g.char);
    if (glyph) {
      const transform = `translate(${f(cx)} ${f(cy)}) rotate(${f(rot)}) scale(${Math.round(s * k * 1000) / 1000}) translate(${f(-glyph.w / 2)} -7)`;
      glyph.strokes.forEach((d) => out.strokes.push({ d, color, width: weight / (s * k), transform }));
    } else {
      out.letters.push({ char: g.char.toLocaleUpperCase("en-IN"), x: cx, y: y + 13 * s + dy, size: 16 * s * k, color, rotate: rot });
    }
  });
  return out;
}

/* --------------------------------------------------------------- the picture */

export interface DrawingInput {
  /** One name, or two for twins. */
  names: string[];
  /** The age as written ("5"), or undefined: then a big star, never a guessed number. */
  age?: string;
  /** "IS" or "ARE" — written small before the age. */
  verb: string;
  box: CrayonBox;
  seed: number;
}

export function composeDrawing({ names, age, verb, box, seed }: DrawingInput): Drawing {
  const rnd = seeded(seed);
  const W = SHEET_W;
  const usable = W - 44;

  /* sky and sun */
  const sky: Plain[] = [{ d: scribble(4, 266, () => 4, () => 21 + rnd() * 4, 4.2, rnd), color: box.sky, width: 4.4, fill: true }];
  const sunC: Pt = [314, 44];
  const sunR = 22;
  const sun: Plain[] = [{ d: wobblyCircle(sunC[0], sunC[1], sunR, rnd), color: box.rays, width: 3.4 }];
  const rays = 11;
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2 + 0.3;
    const r0 = sunR + 6;
    const r1 = r0 + 8 + rnd() * 5;
    sun.push({
      d: line([
        [sunC[0] + Math.cos(a) * r0, sunC[1] + Math.sin(a) * r0],
        [sunC[0] + Math.cos(a) * r1, sunC[1] + Math.sin(a) * r1],
      ]),
      color: box.rays,
      width: 3.2,
    });
  }
  const chord = (x: number) => Math.sqrt(Math.max(0, sunR * sunR - (x - sunC[0]) ** 2)) * 0.86;
  const sunFill: Plain = {
    d: scribble(sunC[0] - sunR + 3, sunC[0] + sunR - 3, (x) => sunC[1] - chord(x), (x) => sunC[1] + chord(x), 2.8, rnd),
    color: box.sun,
    width: 4,
    fill: true,
  };

  /* the name */
  const lines = nameLines(names);
  const laid = lines.map(layLine);
  const widest = Math.max(1, ...laid.map((l) => l.width));
  const s = Math.min(lines.length === 1 ? 3.4 : 2.9, usable / widest);
  const lineGap = Math.max(10, s * 4);
  let y = 94;
  const nameStrokes: Plain[] = [];
  const nameLetters: Omit<HandLetter, "delay">[] = [];
  let colourAt = 0;
  laid.forEach((l, i) => {
    const x = (W - l.width * s) / 2 + (rnd() - 0.5) * 8;
    const shift = colourAt % box.letters.length;
    const colours = [...box.letters.slice(shift), ...box.letters.slice(0, shift)];
    const w = write(lines[i], x, y, s, colours, Math.max(3.2, s * 1.55), rnd);
    nameStrokes.push(...w.strokes);
    nameLetters.push(...w.letters);
    colourAt += l.glyphs.length;
    y += 14 * s + lineGap;
  });

  /* the age, or a star */
  const ageStrokes: Plain[] = [];
  const ageLetters: Omit<HandLetter, "delay">[] = [];
  y += 4 + (lines.length - 1) * 6;
  let ageBottom: number;
  if (age) {
    const small = Math.min(2.7, s * 0.85);
    const verbW = layLine(verb).width * small;
    const num = layLine(age);
    const excl = layLine("!");
    const gapA = 14;
    const gapB = 10;
    let sn = 9.4;
    const total = (k: number) => verbW + gapA + num.width * k + gapB + excl.width * k;
    if (total(sn) > usable) sn = (usable - verbW - gapA - gapB) / (num.width + excl.width);
    const numH = 14 * sn;
    const x0 = (W - total(sn)) / 2;
    const said = write(verb, x0, y + numH - 14 * small, small, [box.letters[1 % box.letters.length]], Math.max(3.4, small * 1.25), rnd, 0.6);
    const nx = x0 + verbW + gapA;
    const weight = Math.min(12, sn * 1.25);
    const first = write(age, nx, y, sn, [box.age], weight, rnd, 0.35);
    // A child goes over the number again, pressing harder: a second, thinner pass just off the first.
    const again = first.strokes.map((st) => ({ ...st, width: st.width * 0.42, transform: `translate(1.8 -1.4) ${st.transform ?? ""}` }));
    const bang = write("!", nx + num.width * sn + gapB, y, sn, [box.age], weight * 0.8, rnd, 0.4);
    ageStrokes.push(...said.strokes, ...first.strokes, ...again, ...bang.strokes);
    ageLetters.push(...said.letters, ...first.letters, ...bang.letters);
    ageBottom = y + numH;
  } else {
    const k = 8.6;
    const cx = W / 2;
    ageStrokes.push({ d: STAR, color: box.age, width: 3.8 / k, transform: `translate(${f(cx - 5 * k)} ${f(y + 0.5 * k)}) rotate(-6 5 7) scale(${k})` });
    const r = 5.2 * k;
    const cy = y + 7.4 * k;
    ageStrokes.push({
      d: scribble(cx - r * 0.66, cx + r * 0.66, (x) => cy - (r * 0.55 - Math.abs(x - cx) * 0.4), (x) => cy + (r * 0.5 - Math.abs(x - cx) * 0.3), 5, rnd),
      color: box.sun,
      width: 4.4,
      fill: true,
    });
    ageBottom = y + 13.5 * k;
  }

  /* the scene */
  const top = ageBottom + 22;
  const ground = top + 150;

  const kx = 92;
  const kid: Plain[] = [
    { d: wobblyCircle(kx, top + 46, 15, rnd, 0.25), color: box.kid, width: 3.2 },
    { d: line([[kx - 6, top + 43], [kx - 5.6, top + 43.4]]), color: box.kid, width: 4.2 },
    { d: line([[kx + 5, top + 43], [kx + 5.4, top + 43.4]]), color: box.kid, width: 4.2 },
    { d: smooth([[kx - 7, top + 50], [kx, top + 55], [kx + 7, top + 50]]), color: box.kid, width: 2.8 },
    { d: line([[kx, top + 61], [kx + 1, top + 106]]), color: box.kid, width: 3.4 },
    { d: line([[kx, top + 72], [kx - 22, top + 58], [kx - 30, top + 46]]), color: box.kid, width: 3.2 },
    { d: line([[kx, top + 72], [kx + 22, top + 60], [kx + 32, top + 48]]), color: box.kid, width: 3.2 },
    { d: line([[kx + 1, top + 106], [kx - 14, top + 146], [kx - 23, top + 147]]), color: box.kid, width: 3.2 },
    { d: line([[kx + 1, top + 106], [kx + 16, top + 146], [kx + 25, top + 146]]), color: box.kid, width: 3.2 },
    // Party hat, with a pom-pom.
    { d: line([[kx - 13, top + 34], [kx + 2, top + 2], [kx + 14, top + 35]]), color: box.hat, width: 3.2 },
    { d: wobblyCircle(kx + 2, top - 2, 3.6, rnd, 0.6), color: box.hat, width: 3 },
  ];
  const hatFill: Plain = {
    d: scribble(kx - 9, kx + 11, (x) => top + 7 + Math.abs(x - (kx + 2)) * 2.1, () => top + 31, 2.6, rnd),
    color: box.hat,
    width: 3,
    fill: true,
  };

  const bx = 196;
  const bw = 112;
  const tx = 218;
  const tw = 68;
  const bTop = top + 100;
  const tTop = top + 64;
  const rect = (x: number, y0: number, w: number, h: number): Pt[] => [
    [x, y0 + h],
    [x + 1, y0],
    [x + w, y0 + 1],
    [x + w - 1, y0 + h],
    [x - 3, y0 + h + 0.5],
  ];
  const wave = (x: number, w: number, y0: number): string => {
    const pts: Pt[] = [];
    const n = Math.round(w / 9);
    for (let i = 0; i <= n * 2; i++) pts.push([x + (i / (n * 2)) * w, y0 + (i % 2 ? 7 : 1)]);
    return smooth(pts);
  };
  const cake: Plain[] = [
    { d: line(rect(bx, bTop, bw, ground - bTop - 2)), color: box.cake, width: 3.4 },
    { d: line(rect(tx, tTop, tw, bTop - tTop)), color: box.cake, width: 3.4 },
    { d: wave(bx, bw, bTop), color: box.icing, width: 3.6 },
    { d: wave(tx, tw, tTop), color: box.icing, width: 3.6 },
  ];
  const candles = age && /^\d+$/.test(age) ? Number(age) : 0;
  if (candles >= 1 && candles <= 10) {
    const span = tw - 16;
    for (let i = 0; i < candles; i++) {
      const cx = tx + 8 + (candles === 1 ? span / 2 : (i / (candles - 1)) * span);
      cake.push({ d: line([[cx, tTop - 1], [cx + (rnd() - 0.5) * 2, tTop - 22]]), color: box.candle, width: candles > 6 ? 3.2 : 4 });
      cake.push({
        d: `M${f(cx)} ${f(tTop - 25)} C${f(cx - 4.5)} ${f(tTop - 29)} ${f(cx - 1)} ${f(tTop - 35)} ${f(cx + 0.5)} ${f(tTop - 37)} C${f(cx + 2)} ${f(tTop - 34)} ${f(cx + 4.5)} ${f(tTop - 29)} ${f(cx)} ${f(tTop - 25)}`,
        color: box.flame,
        width: 2.8,
      });
    }
  } else {
    // No age (or an age with too many candles to draw): a star on the cake instead.
    const k = 1.9;
    cake.push({ d: STAR, color: box.flame, width: 2.8 / k, transform: `translate(${f(tx + tw / 2 - 5 * k)} ${f(tTop - 30)}) scale(${k})` });
  }
  const cakeFill: Plain[] = [
    { d: scribble(bx + 4, bx + bw - 4, () => bTop + 11, () => ground - 6, 3, rnd), color: box.cake, width: 4, fill: true },
    { d: scribble(tx + 4, tx + tw - 4, () => tTop + 11, () => bTop - 4, 3, rnd), color: box.cake, width: 4, fill: true },
  ];

  const fx = 338;
  const fy = top + 96;
  const flower: Plain[] = [
    { d: smooth([[fx + 1, ground], [fx - 2, fy + 30], [fx, fy + 8]]), color: box.grass, width: 3 },
    { d: smooth([[fx - 1, fy + 34], [fx - 11, fy + 25], [fx - 1, fy + 28]]), color: box.grass, width: 2.8 },
  ];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    flower.push({ d: wobblyCircle(fx + Math.cos(a) * 7.5, fy + Math.sin(a) * 7.5, 5, rnd, 0.3), color: box.flower, width: 2.8 });
  }
  flower.push({ d: wobblyCircle(fx, fy, 2.4, rnd, 0.5), color: box.sun, width: 3.4 });

  const grassPts: Pt[] = [];
  for (let x = 6, up = false; x <= W - 6; x += 5 + rnd() * 3, up = !up) grassPts.push([x, up ? ground - 8 - rnd() * 6 : ground + 2]);
  const grass: Plain[] = [{ d: line(grassPts), color: box.grass, width: 3 }];

  const strokes: Stroke[] = [
    ...pace(sky, TIMING.sky),
    ...pace(sun, TIMING.sun, 90),
    ...pace(nameStrokes, TIMING.letters, 90),
    ...pace(ageStrokes, TIMING.age, 140),
    ...pace(kid, TIMING.kid, 90),
    ...pace([...cake, ...flower], TIMING.cake, 90),
    ...pace(grass, TIMING.grass, 500),
    ...pace([sunFill, hatFill, ...cakeFill], TIMING.fills, 300),
  ];
  const handDelay = (i: number, n: number, [a, b]: readonly [number, number]) => Math.round(a + ((b - a) * (i + 0.5)) / Math.max(1, n));
  const letters: HandLetter[] = [
    ...nameLetters.map((l, i) => ({ ...l, delay: handDelay(i, nameLetters.length, TIMING.letters) })),
    ...ageLetters.map((l, i) => ({ ...l, delay: handDelay(i, ageLetters.length, TIMING.age) })),
  ];

  return {
    width: W,
    height: Math.ceil(ground + 14),
    strokes,
    letters,
    end: Math.max(...strokes.map((st) => st.delay + st.dur)),
  };
}
