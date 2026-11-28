/**
 * Phulkari artwork — inline SVG and SVG background tiles, all built on the
 * counted grid of darn stitches (see DESIGN.md). Inline pieces colour
 * themselves from the palette's CSS variables; background tiles cannot read
 * CSS variables, so they are generated per palette (paletteTiles).
 */

import type { CSSProperties } from "react";
import type { PhulkariPalette, Thread } from "./config";

/* ------------------------------------------------------------ colour helpers */

function channels(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as [number, number, number];
}

/** a → b by t (0–1), in plain sRGB — enough for thread highlights and shadows. */
export function mix(a: string, b: string, t: number): string {
  const x = channels(a);
  const y = channels(b);
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
}

export const lit = (hex: string) => mix(hex, "#ffffff", 0.38);
export const deep = (hex: string) => mix(hex, "#000000", 0.3);

export const threadVar = (t: Thread) => `var(--pk-${t})`;

const uri = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
const f = (n: number) => Number(n.toFixed(2));

/* ------------------------------------------------------------ background tiles */

/**
 * Khaddar: hand-spun cotton — a faint warp and weft, and slubs (thick spots in
 * the yarn) as horizontal noise. Neutral light/dark at low alpha, so it works
 * on any ground colour.
 */
export const WEAVE = uri(
  "<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'>" +
    "<filter id='s' x='0' y='0'><feTurbulence type='fractalNoise' baseFrequency='0.9 0.06' numOctaves='2' seed='11' stitchTiles='stitch'/>" +
    "<feColorMatrix values='0 0 0 0 1  0 0 0 0 0.95  0 0 0 0 0.85  0 0 0 0.16 -0.035'/></filter>" +
    "<filter id='d' x='0' y='0'><feTurbulence type='fractalNoise' baseFrequency='0.07 0.85' numOctaves='2' seed='4' stitchTiles='stitch'/>" +
    "<feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.2 -0.05'/></filter>" +
    "<rect width='240' height='240' filter='url(#s)'/><rect width='240' height='240' filter='url(#d)'/>" +
    "</svg>",
);

/** A running stitch for border-image: rounded dashes on a 4px band, with a stitch in each corner. */
function runTile(colour: string): string {
  // 4px corners, a 10px middle (6px dash + 4px gap) that border-image repeats with `round`.
  const dash = (x: number, y: number, w: number, h: number) => `<rect x='${x}' y='${y}' width='${w}' height='${h}' rx='${Math.min(w, h) / 2}'/>`;
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 18 18'><g fill='${colour}'>` +
    dash(0.8, 0.8, 2.4, 2.4) + dash(14.8, 0.8, 2.4, 2.4) + dash(0.8, 14.8, 2.4, 2.4) + dash(14.8, 14.8, 2.4, 2.4) +
    dash(6, 0.8, 6, 2.4) + dash(6, 14.8, 6, 2.4) + dash(0.8, 6, 2.4, 6) + dash(14.8, 6, 2.4, 6) +
    "</g></svg>";
  return uri(svg);
}

/**
 * The hashiya: the sawtooth border of a phulkari — interlocking triangles
 * darned in two silks between two running-stitch lines. 24 × 22 tile.
 */
function hashiyaTile(main: string, accent: string, vertical: boolean): string {
  const rows: string[] = [];
  const stitch = (x: number, y: number, w: number, fill: string) =>
    w > 0.6 ? `<rect x='${f(x)}' y='${f(y)}' width='${f(w)}' height='2.3' rx='1.15' fill='${fill}'/>` : "";
  // running stitch lines
  for (const y of [0.5, 19.2]) for (const x of [1, 9, 17]) rows.push(stitch(x, y, 6, main));
  // four rows of triangles: up (main) centred, down (accent) at the tile edges
  for (let k = 0; k < 4; k++) {
    const y = 4.6 + k * 3.4;
    const up = ((k + 1) / 4) * 24;
    const gap = 1.1;
    rows.push(stitch(12 - up / 2 + gap / 2, y, up - gap, main));
    const side = (24 - up) / 2;
    rows.push(stitch(0, y, side - gap / 2, accent));
    rows.push(stitch(24 - side + gap / 2, y, side - gap / 2, accent));
  }
  const body = rows.join("");
  const svg = vertical
    ? `<svg xmlns='http://www.w3.org/2000/svg' width='22' height='24' viewBox='0 0 22 24'><g transform='translate(22 0) rotate(90)'>${body}</g></svg>`
    : `<svg xmlns='http://www.w3.org/2000/svg' width='24' height='22' viewBox='0 0 24 22'>${body}</svg>`;
  return uri(svg);
}

/** Darn stitches in a twill step (each row's picks shifted by one cell) — the bagh's surface as a fill. */
function darnTile(colour: string, alpha: number): string {
  const rows: string[] = [];
  for (let r = 0; r < 3; r++) {
    for (let k = -1; k < 3; k++) {
      const x = k * 9 + r * 3 + 0.6;
      rows.push(`<rect x='${x}' y='${r * 4 + 0.7}' width='7.8' height='2.6' rx='1.3'/>`);
    }
  }
  return uri(
    `<svg xmlns='http://www.w3.org/2000/svg' width='27' height='12' viewBox='0 0 27 12'><g fill='${colour}' fill-opacity='${alpha}'>${rows.join("")}</g></svg>`,
  );
}

/** Every per-palette tile and derived colour, as CSS custom properties for the root. */
export function paletteTiles(p: PhulkariPalette): Record<string, string> {
  const accent = p[p.accents[1] ?? "magenta"];
  return {
    "--pk-weave": WEAVE,
    "--pk-gold-lit": lit(p.gold),
    "--pk-gold-deep": deep(p.gold),
    "--pk-run-gold": runTile(p.gold),
    "--pk-run-saffron": runTile(p.saffron),
    "--pk-run-magenta": runTile(p.magenta),
    "--pk-run-green": runTile(p.green),
    "--pk-run-white": runTile(p.white),
    "--pk-run-cloth": runTile(p.clothDeep),
    "--pk-hashiya": hashiyaTile(p.gold, accent, false),
    "--pk-hashiya-v": hashiyaTile(p.gold, accent, true),
    "--pk-darn": darnTile(p.gold, 0.22),
    "--pk-darn-solid": darnTile(p.gold, 1),
  };
}

/* ------------------------------------------------------------ inline ornaments */

type Pt = [number, number];

/**
 * The phulkari eight-point star: eight rhombi meeting at the centre, each
 * darned with floats parallel to one of its edges — alternate petals take the
 * other edge, so light catches them differently (the way silk floss does).
 */
export function Star({
  size = 28,
  threads = ["gold", "magenta"],
  lines = 4,
  className = "",
  style,
}: {
  size?: number;
  threads?: [Thread, Thread];
  /** Floats per petal; 0 draws flat petals (for very small stars). */
  lines?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const s = 23;
  const petals = Array.from({ length: 8 }, (_, i) => {
    const theta = (i * Math.PI) / 4 - Math.PI / 2;
    const a: Pt = [s * Math.cos(theta - Math.PI / 8), s * Math.sin(theta - Math.PI / 8)];
    const b: Pt = [s * Math.cos(theta + Math.PI / 8), s * Math.sin(theta + Math.PI / 8)];
    const t: Pt = [a[0] + b[0], a[1] + b[1]];
    return { a, b, t, i };
  });
  const sw = lines ? (s * Math.sin(Math.PI / 4)) / lines : 0;

  return (
    <svg viewBox="-46 -46 92 92" width={size} height={size} className={className} style={style} aria-hidden="true" focusable="false">
      {petals.map(({ a, b, t, i }) => {
        const colour = threadVar(threads[i % 2]);
        if (!lines) {
          return <path key={i} d={`M0 0L${f(a[0])} ${f(a[1])}L${f(t[0])} ${f(t[1])}L${f(b[0])} ${f(b[1])}Z`} fill={colour} />;
        }
        // Floats parallel to edge O→A (even petals) or O→B (odd petals).
        const [along, across] = i % 2 === 0 ? [a, b] : [b, a];
        return (
          <g key={i} stroke={colour} strokeWidth={f(sw * 0.78)} strokeLinecap="round">
            {Array.from({ length: lines }, (_, k) => {
              const u = (k + 0.5) / lines;
              const start: Pt = [across[0] * u, across[1] * u];
              const inset = 0.09;
              const x1 = start[0] + along[0] * inset;
              const y1 = start[1] + along[1] * inset;
              const x2 = start[0] + along[0] * (1 - inset);
              const y2 = start[1] + along[1] * (1 - inset);
              return <line key={k} x1={f(x1)} y1={f(y1)} x2={f(x2)} y2={f(y2)} />;
            })}
          </g>
        );
      })}
      <rect x="-3.2" y="-3.2" width="6.4" height="6.4" transform="rotate(45)" fill={threadVar(threads[1])} />
    </svg>
  );
}

/** Three stitches — the rule under every heading (a darner's test stitch). */
export function StitchRule({ className = "", accent = "magenta" }: { className?: string; accent?: Thread }) {
  return (
    <svg viewBox="0 0 54 8" width="54" height="8" className={className} aria-hidden="true" focusable="false">
      <rect x="1" y="2.4" width="14" height="3.2" rx="1.6" fill="var(--pk-gold)" />
      <rect x="20" y="2.4" width="14" height="3.2" rx="1.6" fill={threadVar(accent)} />
      <rect x="39" y="2.4" width="14" height="3.2" rx="1.6" fill="var(--pk-gold)" />
    </svg>
  );
}

/** A small darned lozenge — separators between countdown units and families. */
export function Lozenge({ thread = "gold", size = 12, className = "" }: { thread?: Thread; size?: number; className?: string }) {
  // Four rows of floats, widest in the middle: a counted-thread diamond.
  const rows: [number, number][] = [
    [5, 2],
    [3, 6],
    [3, 6],
    [5, 2],
  ];
  return (
    <svg viewBox="0 0 12 12" width={size} height={size} className={className} aria-hidden="true" focusable="false">
      {rows.map(([x, w], i) => (
        <rect key={i} x={x} y={0.6 + i * 2.8} width={w} height={2.2} rx={1.1} fill={threadVar(thread)} />
      ))}
    </svg>
  );
}
