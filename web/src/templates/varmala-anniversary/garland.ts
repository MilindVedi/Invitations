import { seeded } from "../kit/random";

/**
 * Where every flower of a varmala sits. Pure maths, no DOM: the server and the
 * browser compute the same garland, so there is never a hydration mismatch,
 * and the live preview can re-run it on every keystroke for free.
 *
 * A garland is a closed loop seen from the front, the way it hangs on a person:
 * a short, flat arc behind the nape (the "back" — smaller, in shadow), the two
 * sides falling past the shoulders, and a deep front drop that ends in a slight
 * point where the phundna (tassel) hangs. The name sits at the loop's widest
 * line, where a face would be.
 */

export interface LoopShape {
  /** viewBox width and height. */
  w: number;
  h: number;
  /** Half-width of the loop (to the centre of the strand). */
  a: number;
  /** The widest line — where the name is centred. */
  cy: number;
  /** Rise of the back arc above cy, and drop of the front below it. */
  top: number;
  drop: number;
  /** Extra point at the bottom of the drop. */
  vee: number;
}

/** Two people side by side: a tall loop each. */
export const PAIR_LOOP: LoopShape = { w: 200, h: 252, a: 87, cy: 72, top: 56, drop: 116, vee: 9 };
/** One name or a title: a broader loop. */
export const SOLO_LOOP: LoopShape = { w: 320, h: 256, a: 146, cy: 76, top: 58, drop: 112, vee: 9 };

export type FlowerKind = "m" | "r" | "b" | "l";

export interface Flower {
  kind: FlowerKind;
  x: number;
  y: number;
  /** Degrees. */
  rotate: number;
  scale: number;
}

export interface Tassel {
  /** The big flower that closes the loop. */
  knot: Flower;
  strings: { x1: number; y1: number; x2: number; y2: number; beads: Flower[] }[];
}

export interface GarlandLayout {
  shape: LoopShape;
  /** Behind the nape: drawn first, smaller and shaded. */
  back: Flower[];
  front: Flower[];
  tassel: Tassel;
}

/** Centre-to-centre distance between flowers along the strand: less than a flower's width, so they crowd like real ones. */
const PITCH = 9.2;

function pointAt(s: LoopShape, t: number): [number, number] {
  const c = Math.cos(t);
  const x = s.w / 2 + s.a * Math.sin(t);
  const y = c >= 0 ? s.cy - s.top * c : s.cy - s.drop * c + s.vee * Math.pow(-c, 10);
  return [x, y];
}

const KINDS = new Set<string>(["m", "r", "b", "l"]);

export function layoutGarland(shape: LoopShape, stringing: string, seed: number): GarlandLayout {
  const pattern = Array.from(stringing).filter((ch) => KINDS.has(ch)) as FlowerKind[];
  const kinds: FlowerKind[] = pattern.length ? pattern : ["m"];
  const rand = seeded(seed);

  // Sample the loop finely and walk it by arc length, so flowers are evenly spaced however the curve bends.
  const SAMPLES = 900;
  const pts: [number, number][] = [];
  for (let i = 0; i <= SAMPLES; i++) pts.push(pointAt(shape, (i / SAMPLES) * Math.PI * 2));
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = cum[cum.length - 1];
  const count = Math.round(total / PITCH);
  const step = total / count;

  const back: Flower[] = [];
  const front: Flower[] = [];
  const leaves: { flower: Flower; isBack: boolean }[] = [];
  let j = 0;
  for (let n = 0; n < count; n++) {
    const target = n * step + step / 2;
    while (j < cum.length - 2 && cum[j + 1] < target) j++;
    const f = (target - cum[j]) / Math.max(1e-6, cum[j + 1] - cum[j]);
    const [x0, y0] = pts[j];
    const [x1, y1] = pts[j + 1];
    const x = x0 + (x1 - x0) * f;
    const y = y0 + (y1 - y0) * f;
    const tangent = Math.atan2(y1 - y0, x1 - x0);
    // Outward normal (the loop runs clockwise from the top).
    const nx = Math.sin(tangent);
    const ny = -Math.cos(tangent);
    const t = ((j + f) / SAMPLES) * Math.PI * 2;
    const isBack = Math.cos(t) > 0.42;
    const kind = kinds[n % kinds.length];

    if (kind === "l") {
      // A leaf pokes out of the strand, alternately to the outside and the inside.
      const side = n % 2 === 0 ? 1 : -1;
      const deg = (tangent * 180) / Math.PI + side * (62 + rand() * 18);
      leaves.push({
        isBack,
        flower: { kind, x: x + nx * side * 5, y: y + ny * side * 5, rotate: deg, scale: (isBack ? 0.82 : 1) * (0.9 + rand() * 0.2) },
      });
      // A leaf takes no place on the string: put a flower there too.
    }
    const flowerKind: FlowerKind = kind !== "l" ? kind : (kinds.find((k) => k !== "l") ?? "m");
    // Two loose rows, the way strung flowers sit: a little in, a little out.
    const wobble = (n % 2 === 0 ? 2.7 : -2.7) + (rand() - 0.5) * 1.4;
    const flower: Flower = {
      kind: flowerKind,
      x: x + nx * wobble,
      y: y + ny * wobble,
      rotate: flowerKind === "b" ? (tangent * 180) / Math.PI + 90 + (rand() - 0.5) * 50 : rand() * 360,
      scale: (isBack ? 0.86 : 1.1) * (0.92 + rand() * 0.18),
    };
    (isBack ? back : front).push(flower);
  }

  // Leaves tuck under the flowers of their own layer.
  const backLeaves = leaves.filter((l) => l.isBack).map((l) => l.flower);
  const frontLeaves = leaves.filter((l) => !l.isBack).map((l) => l.flower);

  // The phundna: a large flower where the loop closes, then three short strings ending in beads.
  const bottomY = shape.cy + shape.drop + shape.vee;
  const main = kinds.find((k) => k !== "l") ?? "m";
  const accent = kinds.find((k) => k !== "l" && k !== main) ?? main;
  const cx = shape.w / 2;
  const knot: Flower = { kind: accent, x: cx, y: bottomY + 3, rotate: rand() * 360, scale: 1.75 };
  const strings = [-11, 0, 11].map((dx, i) => {
    const len = i === 1 ? 36 : 30;
    const y1 = bottomY + 12;
    const x2 = cx + dx;
    const y2 = Math.min(shape.h - 4, y1 + len);
    const beads: Flower[] = [0.38, 0.72].map((p, k) => ({
      kind: k === 0 ? main : accent,
      x: cx + dx * p * 0.9,
      y: y1 + (y2 - y1) * p,
      rotate: main === "b" && k === 0 ? 90 + dx * 2 : rand() * 360,
      scale: 0.7,
    }));
    return { x1: cx, y1, x2, y2, beads };
  });

  return { shape, back: [...backLeaves, ...back], front: [...frontLeaves, ...front], tassel: { knot, strings } };
}
