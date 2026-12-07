import { seeded } from "../kit/random";
import type { Wood } from "./config";

/**
 * The cut face of a trunk, generated — never a picture. Coordinates are SVG
 * user units with the pith at (0, 0), so every ring can grow from the pith
 * with a plain transform-origin of 0 0.
 *
 * A real cross-section is not a target: the pith sits off-centre (the tree
 * leaned towards the light, so the rings are wider on one side), the outline
 * wanders in a few slow lobes that every ring shares, young years are wide
 * and later ones narrow, a dry year now and then leaves a tight ring, the
 * pale sapwood sits just under the bark, and drying opens a couple of checks
 * from the bark inward. All of it seeded, so server and browser draw the same
 * tree and every invitation has its own.
 */

export interface Ring {
  d: string;
  fill: string;
  stroke: string;
  strokeWidth: number;
  /** Scale it grows from: the previous ring's radius over its own, so it emerges from under it. */
  from: number;
  /** 0 for the innermost ring, 1 for the outermost — the CSS turns it into a delay. */
  at: number;
}

export interface Trunk {
  viewBox: string;
  /** The carved centre. */
  heart: { r: number; d: string; lines: string[] };
  /** Outermost first, so each ring paints over the larger ones and shows as a band. */
  rings: Ring[];
  cambium: string;
  bark: string;
  barkMarks: { d: string; w: number }[];
  checks: string[];
}

const POINTS = 120;
const TAU = Math.PI * 2;
const HEART_R = 62;
const f = (n: number) => n.toFixed(1);

/** A closed, smooth path through points (Catmull-Rom as cubic Béziers). */
function closedPath(pts: [number, number][]): string {
  const n = pts.length;
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return `${d}Z`;
}

const cache = new Map<string, Trunk>();

export function growTrunk(count: number, seed: number, wood: Wood): Trunk {
  const key = `${count}:${seed}:${wood.early.join()}:${wood.sap}:${wood.bark}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const rand = seeded(seed);
  const between = (a: number, b: number) => a + (b - a) * rand();

  // Ring widths: wide young years narrowing with age, an occasional tight dry year.
  const avg = Math.min(13, Math.max(2.4, 118 / count));
  const raw = Array.from({ length: count }, (_, i) => {
    const trend = 1.3 - 0.55 * (i / Math.max(1, count - 1));
    const dry = rand() < 0.09 ? 0.5 : 1;
    return trend * dry * between(0.68, 1.32);
  });
  const sum = raw.reduce((a, b) => a + b, 0);
  const widths = raw.map((w) => (w / sum) * avg * count);
  const radii: number[] = [];
  widths.reduce((r, w) => {
    radii.push(r + w);
    return r + w;
  }, HEART_R);
  const outer = radii[radii.length - 1] ?? HEART_R;

  // The shared shape: off-centre growth plus three slow lobes, stronger further out.
  const eccAngle = between(0, TAU);
  const ecc = between(0.08, 0.14);
  const lobes = [2, 3, 5].map((k) => ({ k, a: between(0.012, 0.03) * (k === 2 ? 1.3 : 1), p: between(0, TAU) }));
  const radiusAt = (theta: number, r: number) => {
    const reach = r / outer;
    const lean = 1 + ecc * reach * Math.cos(theta - eccAngle);
    const wobble = 1 + lobes.reduce((s, l) => s + l.a * Math.pow(reach, 0.7) * Math.sin(l.k * theta + l.p), 0);
    return r * lean * wobble;
  };
  const ringPoints = (r: number, jitter: number): [number, number][] => {
    const own = [4, 7, 11].map((k) => ({ k, p: between(0, TAU), a: jitter * between(0.4, 1) }));
    return Array.from({ length: POINTS }, (_, i) => {
      const t = (i / POINTS) * TAU;
      const rr = radiusAt(t, r) + own.reduce((s, o) => s + o.a * Math.sin(o.k * t + o.p), 0);
      return [rr * Math.cos(t), rr * Math.sin(t)];
    });
  };

  const sapFrom = count - Math.max(1, Math.round(count * 0.2));
  const rings: Ring[] = radii.map((r, i) => {
    const sap = i >= sapFrom;
    const w = widths[i];
    return {
      d: closedPath(ringPoints(r, Math.min(0.55, w * 0.16))),
      fill: sap ? wood.sap : wood.early[rand() < 0.62 ? 0 : 1],
      stroke: sap ? wood.sapLate : wood.late,
      strokeWidth: Number(Math.min(2.4, Math.max(0.55, w * between(0.16, 0.3))).toFixed(2)),
      from: Number(((i === 0 ? HEART_R * 0.96 : radii[i - 1]) / r).toFixed(4)),
      at: count > 1 ? Number(Math.pow(i / (count - 1), 0.92).toFixed(4)) : 0,
    };
  });

  // Heart disc and the faint years before the carving.
  const heart = {
    r: HEART_R,
    d: closedPath(ringPoints(HEART_R, 0.3)),
    lines: [0.28, 0.47, 0.63, 0.8, 0.93].map((k) => closedPath(ringPoints(HEART_R * k, 0.25))),
  };

  // Bark: a rough band round the outermost ring.
  const barkInner = outer + 0.6;
  const thick = 8 + outer * 0.035;
  const rough = Array.from({ length: 6 }, () => ({ k: Math.floor(between(9, 26)), p: between(0, TAU), a: between(0.4, 1.1) }));
  const barkPts: [number, number][] = Array.from({ length: POINTS * 2 }, (_, i) => {
    const t = (i / (POINTS * 2)) * TAU;
    const base = radiusAt(t, barkInner);
    const r = base + thick + rough.reduce((s, o) => s + o.a * Math.sin(o.k * t + o.p), 0) + between(-0.9, 0.9);
    return [r * Math.cos(t), r * Math.sin(t)];
  });
  const bark = closedPath(barkPts);
  const cambium = closedPath(ringPoints(barkInner, 0));

  const barkMarks: { d: string; w: number }[] = [];
  if (wood.barkMarks === "radial") {
    for (let i = 0; i < 84; i++) {
      const t = (i / 84) * TAU + between(-0.03, 0.03);
      // Fissures stay inside the band: the rough outer edge dips by up to ~4 units.
      const base = radiusAt(t, barkInner);
      const r0 = base + between(1.2, thick * 0.3);
      const r1 = Math.min(r0 + between(thick * 0.25, thick * 0.55), base + thick - 4.5);
      const bend = between(-0.012, 0.012);
      barkMarks.push({ d: `M${f(r0 * Math.cos(t))} ${f(r0 * Math.sin(t))}L${f(r1 * Math.cos(t + bend))} ${f(r1 * Math.sin(t + bend))}`, w: Number(between(0.7, 1.6).toFixed(2)) });
    }
  } else {
    for (let i = 0; i < 30; i++) {
      const t = between(0, TAU);
      const r = radiusAt(t, barkInner) + thick * between(0.35, 0.7);
      const span = between(4, 12) / r;
      const a = t - span / 2;
      const b = t + span / 2;
      barkMarks.push({ d: `M${f(r * Math.cos(a))} ${f(r * Math.sin(a))}A${f(r)} ${f(r)} 0 0 1 ${f(r * Math.cos(b))} ${f(r * Math.sin(b))}`, w: Number(between(1.3, 2.6).toFixed(2)) });
    }
  }

  // Two drying checks: thin wedges from the bark in towards the heart.
  const checks = [0, 1].map((n) => {
    const t = eccAngle + Math.PI * (0.55 + n * 0.8) + between(-0.4, 0.4);
    const rOut = radiusAt(t, barkInner) - 0.5;
    const rIn = HEART_R + (outer - HEART_R) * between(0.35, 0.65);
    const half = between(1, 1.8) / rOut;
    const mid = (rOut + rIn) / 2;
    const kink = between(-0.025, 0.025);
    return `M${f(rIn * Math.cos(t))} ${f(rIn * Math.sin(t))}L${f(mid * Math.cos(t + kink + half * 0.5))} ${f(mid * Math.sin(t + kink + half * 0.5))}L${f(rOut * Math.cos(t + half))} ${f(rOut * Math.sin(t + half))}L${f(rOut * Math.cos(t - half))} ${f(rOut * Math.sin(t - half))}L${f(mid * Math.cos(t + kink - half * 0.5))} ${f(mid * Math.sin(t + kink - half * 0.5))}Z`;
  });

  // Square viewBox round the bark, with the pith wherever the tree put it.
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const [x, y] of barkPts) {
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }
  const size = Math.max(maxX - minX, maxY - minY) + 8;
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const trunk: Trunk = {
    viewBox: `${f(cx - size / 2)} ${f(cy - size / 2)} ${f(size)} ${f(size)}`,
    heart,
    rings: rings.reverse(),
    cambium,
    bark,
    barkMarks,
    checks,
  };
  if (cache.size > 24) cache.clear();
  cache.set(key, trunk);
  return trunk;
}
