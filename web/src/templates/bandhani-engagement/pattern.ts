import { hashString, seeded } from "../kit/random";

/**
 * The bandhani, generated. Every dot is a place where the cloth was pinched
 * and tied before dyeing, so it stays pale. Two rounds of tying, as in real
 * two-colour bandhani:
 *
 *   tie 1 — tied before the first (light) dye: stays the white of the cloth;
 *   tie 2 — tied after the first dye: stays the first dye's colour once the
 *           last dye floods the rest.
 *
 * Positions are seeded from the site's slug (kit/random), so each invitation
 * is tied a little differently and server and browser draw the same dots.
 * Nothing here animates: the dots are static SVG, drawn once and reused with
 * <use> by every layer; the dye flood is a clip on the layers (bandhani.tsx).
 */

export interface Dot {
  x: number;
  y: number;
  r: number;
  tie: 1 | 2;
}

/**
 * The medallion (chandrakala), in a -500…500 box. The centre inside RESIST
 * was bound off whole, so it stays undyed: the names sit there.
 */
export const RESIST = 388;

export interface Bandhani {
  medallion: Dot[];
  /** One repeat of the field between the medallion and the border (px). */
  field: { size: number; dots: Dot[] };
  /** One repeat of the border band (px), running along x. */
  border: { w: number; h: number; dots: Dot[] };
  /** The dye's spreading edge: radius factors per angle, start and end. */
  flood: { angles: number[]; start: number[]; end: number[] };
}

const TAU = Math.PI * 2;

function build(seed: number): Bandhani {
  const rand = seeded(seed);
  /** Hand-tied: never quite on the grid, never quite the same size. */
  const jitter = (amount: number) => (rand() - 0.5) * 2 * amount;
  const dot = (x: number, y: number, r: number, tie: 1 | 2, wobble = 2.2): Dot => ({
    x: round(x + jitter(wobble)),
    y: round(y + jitter(wobble)),
    r: round(r * (0.86 + rand() * 0.28)),
    tie,
  });
  const ring = (radius: number, count: number, r: number, tie: 1 | 2, offset = 0, wobble = 2.2) => {
    const turn = rand() * 0.01;
    return Array.from({ length: count }, (_, i) => {
      const a = ((i + offset) / count) * TAU + turn;
      return dot(Math.cos(a) * radius, Math.sin(a) * radius, r, tie, wobble);
    });
  };

  const medallion: Dot[] = [
    // Outer edge: a fine line of white, then big first-dye bindis with white between.
    ...ring(484, 92, 5.6, 1),
    ...ring(456, 40, 11.5, 2, 0, 2.6),
    ...ring(456, 40, 4.6, 1, 0.5),
  ];
  // Chandrakala scallops: 20 shallow arcs of white dots facing the centre, a first-dye dot in each.
  const petals = 20;
  for (let k = 0; k < petals; k++) {
    const mid = (k / petals) * TAU;
    const step = TAU / petals / 6;
    for (let t = -2.5; t <= 2.5; t += 1) {
      const a = mid + t * step;
      const radius = 424 - (2.5 - Math.abs(t)) * 9;
      medallion.push(dot(Math.cos(a) * radius, Math.sin(a) * radius, 5, 1, 1.4));
    }
    const inner = 430;
    medallion.push(dot(Math.cos(mid) * inner, Math.sin(mid) * inner, 6.8, 2, 1.2));
  }
  // The resist's own rim: a tight run of tiny white dots.
  medallion.push(...ring(RESIST + 4, 120, 3.2, 1, 0, 1.2));

  // Field: rows of four-dot tikkis (white, a first-dye heart) staggered with single first-dye dots.
  // Two by two cells per repeat, each tied on its own, so the repeat is too wide to see.
  const cell = 46;
  const size = cell * 2;
  const field: Dot[] = [];
  const tikki = (cx: number, cy: number) => {
    const s = 3.6;
    field.push(dot(cx - s, cy, 1.9, 1, 0.5), dot(cx + s, cy, 1.9, 1, 0.5), dot(cx, cy - s, 1.9, 1, 0.5), dot(cx, cy + s, 1.9, 1, 0.5));
    field.push(dot(cx, cy, 1.1, 2, 0.3));
  };
  for (const [ox, oy] of [
    [0, 0],
    [cell, 0],
    [0, cell],
    [cell, cell],
  ]) {
    tikki(ox + cell * 0.25 + jitter(1.5), oy + cell * 0.25 + jitter(1.5));
    field.push(dot(ox + cell * 0.75, oy + cell * 0.75, 2.5, 2, 1.8));
    field.push(dot(ox + cell * 0.75, oy + cell * 0.25, 1.5, 1, 1.8), dot(ox + cell * 0.25, oy + cell * 0.75, 1.5, 1, 1.8));
  }

  // Border band, 30 × 46: white beads, a row of big first-dye dots with white between, white beads.
  const w = 30;
  const h = 46;
  const border: Dot[] = [
    dot(w * 0.25, 8, 2.3, 1, 0.6),
    dot(w * 0.75, 8, 2.3, 1, 0.6),
    dot(w * 0.5, 23, 5.2, 2, 0.9),
    dot(0, 23, 1.8, 1, 0.3),
    dot(w, 23, 1.8, 1, 0.3),
    dot(w * 0.25, 38, 2.3, 1, 0.6),
    dot(w * 0.75, 38, 2.3, 1, 0.6),
  ];

  // The flood: dye soaks unevenly along the weave, so its edge has lobes.
  const points = 72;
  const angles: number[] = [];
  const start: number[] = [];
  const end: number[] = [];
  const phase = [rand() * TAU, rand() * TAU, rand() * TAU];
  const lobes = (a: number) => 0.6 * Math.sin(3 * a + phase[0]) + 0.3 * Math.sin(5 * a + phase[1]) + 0.1 * Math.sin(9 * a + phase[2]);
  for (let i = 0; i < points; i++) {
    const a = ((i + jitter(0.3)) / points) * TAU;
    angles.push(round(a, 4));
    // Starts inside the undyed centre (0.388 of the medallion), ends past every corner (0.71 vmax).
    start.push(round(0.24 + 0.08 * lobes(a) + jitter(0.01), 3));
    end.push(round(0.9 + 0.1 * lobes(a + 0.4) + jitter(0.02), 3));
  }

  return { medallion, field: { size, dots: field }, border: { w, h, dots: border }, flood: { angles, start, end } };
}

function round(n: number, digits = 2): number {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
}

const cache = new Map<string, Bandhani>();

/** The bandhani for a site — the same dots for the same slug, every render. */
export function bandhaniFor(slug: string): Bandhani {
  let found = cache.get(slug);
  if (!found) {
    found = build(hashString(`bandhani:${slug}`));
    if (cache.size > 50) cache.clear();
    cache.set(slug, found);
  }
  return found;
}

/**
 * The dye's edge as a CSS polygon. Starts just inside the undyed centre (a
 * fraction of the medallion's size) and ends well past every corner (vmax),
 * with the same number of points so the browser can interpolate the clip.
 * `grow` pushes a layer's edge a little ahead — the wet front.
 */
export function floodPolygon(flood: Bandhani["flood"], phase: "start" | "end", grow = 1): string {
  const radii = phase === "start" ? flood.start : flood.end;
  const unit = phase === "start" ? "var(--bd-med)" : "100vmax";
  const pts = flood.angles.map((a, i) => {
    const r = radii[i] * grow;
    const x = round(Math.cos(a) * r, 4);
    const y = round(Math.sin(a) * r, 4);
    return `calc(50% + ${unit} * ${x}) calc(50% + ${unit} * ${y})`;
  });
  return `polygon(${pts.join(", ")})`;
}
