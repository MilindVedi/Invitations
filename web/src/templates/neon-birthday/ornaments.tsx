import type { CSSProperties } from "react";
import { seeded } from "../kit/random";

/**
 * Drawn-in-code materials for the wall and the hardware on it. Textures are
 * SVG tiles returned as CSS url() values, set as custom properties on the root.
 */

const svgUrl = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

/**
 * Painted brick in running bond: every brick its own shade (seeded, so server
 * and browser agree), a lit top edge and a shadowed bottom edge, recessed mortar.
 */
export function brickTile({ face, mortar, seed, relief = 1 }: { face: string; mortar: string; seed: number; relief?: number }): string {
  const rand = seeded(seed);
  const W = 52;
  const H = 17;
  const M = 3;
  const cols = 3;
  const rows = 6;
  const tw = cols * (W + M);
  const th = rows * (H + M);
  let bricks = "";
  for (let r = 0; r < rows; r++) {
    const offset = r % 2 ? -(W + M) / 2 : 0;
    const count = r % 2 ? cols + 1 : cols;
    const shades: number[] = [];
    for (let c = 0; c < count; c++) {
      // The half brick that leaves the right edge re-enters on the left: same shade.
      const shade = r % 2 && c === cols ? shades[0] : (rand() * 2 - 1) * 0.07;
      shades.push(shade);
      const x = offset + c * (W + M) + M / 2;
      const y = r * (H + M) + M / 2;
      const tone = shade >= 0 ? `fill='#fff' fill-opacity='${shade.toFixed(3)}'` : `fill='#000' fill-opacity='${(-shade).toFixed(3)}'`;
      bricks +=
        `<rect x='${x}' y='${y}' width='${W}' height='${H}' rx='1.6' fill='${face}'/>` +
        `<rect x='${x}' y='${y}' width='${W}' height='${H}' rx='1.6' ${tone}/>` +
        `<rect x='${x + 1}' y='${y}' width='${W - 2}' height='1' fill='#fff' fill-opacity='${(0.07 * relief).toFixed(3)}'/>` +
        `<rect x='${x + 1}' y='${y + H - 1.2}' width='${W - 2}' height='1.2' fill='#000' fill-opacity='${(0.22 * relief).toFixed(3)}'/>`;
    }
  }
  return svgUrl(
    `<svg xmlns='http://www.w3.org/2000/svg' width='${tw}' height='${th}' viewBox='0 0 ${tw} ${th}'>` +
      `<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.16 0'/></filter>` +
      `<rect width='100%' height='100%' fill='${mortar}'/>${bricks}<rect width='100%' height='100%' filter='url(#n)'/></svg>`,
  );
}

/** Paper grain: fine fractal noise, multiplied over the flyer and the register page. */
export const GRAIN = svgUrl(
  `<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.2  0 0 0 0 0.1  0 0 0 0 0.1  0 0 0 0.13 0'/></filter><rect width='100%' height='100%' filter='url(#g)'/></svg>`,
);

/** A deckled sheet edge: a polygon that wanders a little around the rectangle. */
export function deckle(seed: number): string {
  const rand = seeded(seed);
  const points: string[] = [];
  const j = () => (rand() * 0.9).toFixed(2);
  for (let i = 0; i <= 10; i++) points.push(`${i * 10}% ${j()}%`);
  for (let i = 1; i <= 10; i++) points.push(`calc(100% - ${j()}%) ${i * 10}%`);
  for (let i = 9; i >= 0; i--) points.push(`${i * 10}% calc(100% - ${j()}%)`);
  for (let i = 9; i >= 1; i--) points.push(`${j()}% ${i * 10}%`);
  return `polygon(${points.join(", ")})`;
}

/** The chrome caps of the standoffs that hold the acrylic off the wall. */
export function Standoffs() {
  return (
    <>
      <span className="nn-standoff" style={{ left: "var(--nn-so)", top: "var(--nn-so)" }} />
      <span className="nn-standoff" style={{ right: "var(--nn-so)", top: "var(--nn-so)" }} />
      <span className="nn-standoff" style={{ left: "var(--nn-so)", bottom: "var(--nn-so)" }} />
      <span className="nn-standoff" style={{ right: "var(--nn-so)", bottom: "var(--nn-so)" }} />
    </>
  );
}

/** A four-point sparkle bent in tube: unlit glass underneath, the lit tube over it. */
export function Sparkle({ className = "", style, tube = "b" }: { className?: string; style?: CSSProperties; tube?: "a" | "b" }) {
  const d = "M20 2 C21.6 13 27 18.4 38 20 C27 21.6 21.6 27 20 38 C18.4 27 13 21.6 2 20 C13 18.4 18.4 13 20 2 Z";
  return (
    <span className={`nn-spark nn-tube-${tube} ${className}`} style={style} aria-hidden="true">
      <svg viewBox="0 0 40 40" className="nn-spark-glass">
        <path d={d} fill="none" strokeWidth="1.9" strokeLinejoin="round" />
      </svg>
      <svg viewBox="0 0 40 40" className="nn-spark-light nn-light">
        <path d={d} fill="none" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

/** A strip of translucent tape. */
export function Tape({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return <span className={`nn-tape ${className}`} style={style} aria-hidden="true" />;
}

/** The clipboard's spring clip. */
export function Clip() {
  return (
    <svg viewBox="0 0 140 54" className="nn-clip" aria-hidden="true">
      <defs>
        <linearGradient id="nn-clip-metal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F4F2F5" />
          <stop offset="0.45" stopColor="#B9B5BD" />
          <stop offset="0.55" stopColor="#8E8992" />
          <stop offset="1" stopColor="#D9D6DC" />
        </linearGradient>
      </defs>
      <path d="M48 6 h44 a6 6 0 0 1 6 6 v6 h-56 v-6 a6 6 0 0 1 6 -6 Z" fill="url(#nn-clip-metal)" stroke="#5E5963" strokeWidth="1" />
      <circle cx="70" cy="13" r="3.2" fill="#3E3a42" />
      <path d="M8 22 h124 a4 4 0 0 1 4 4 v10 c0 6 -6 10 -12 10 H16 c-6 0 -12 -4 -12 -10 V26 a4 4 0 0 1 4 -4 Z" fill="url(#nn-clip-metal)" stroke="#5E5963" strokeWidth="1" />
      <path d="M14 30 H126" stroke="#fff" strokeOpacity="0.7" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

/** A hand-drawn tick. */
export function Tick({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M4 13.5 C6.5 15 8 17 9.5 19.5 C12.5 12.5 16 7.5 21 3.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" pathLength={1} />
    </svg>
  );
}
