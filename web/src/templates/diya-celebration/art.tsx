import type { CSSProperties } from "react";
import { FLOOR } from "./config";

/**
 * Everything drawn for Diya: the clay lamp, the rangoli, the bandhanwar of
 * marigolds and mango leaves. Plain SVG, no hooks — safe on server and client.
 * Colours are the palette's CSS variables.
 */

/* ------------------------------------------------------------- geometry */

export interface LampSpot {
  x: number;
  y: number;
  /** Perspective scale: 1 nearest the guest. */
  s: number;
  angle: number;
}

const rad = (deg: number) => (deg * Math.PI) / 180;
/** Rounded so server and browser print identical attributes (float noise differs between engines). */
export const r2 = (n: number) => Math.round(n * 100) / 100;

export function ringPoint(angle: number) {
  const ry = FLOOR.ringRadius * FLOOR.squash;
  const sin = Math.sin(rad(angle));
  return {
    x: r2(FLOOR.cx + FLOOR.ringRadius * Math.cos(rad(angle))),
    y: r2(FLOOR.cy + ry * sin),
    s: r2(0.58 + 0.42 * ((sin + 1) / 2)),
  };
}

export const LAMPS: LampSpot[] = FLOOR.angles.map((angle) => ({ ...ringPoint(angle), angle }));

/** Where a lamp's flame starts (the wick), in floor units. */
export const WICK = { x: 24, y: -5.5 };
export const wickOf = (lamp: { x: number; y: number; s: number }) => ({ x: r2(lamp.x + WICK.x * lamp.s), y: r2(lamp.y + WICK.y * lamp.s) });

/* ------------------------------------------------------------- the diya */

const BODY = "M-21 -1 C-21 -6 -10 -8 0 -8 C9 -8 18 -6 29 -3 C26 2 20 9 12 12 C6 14 -6 14 -12 12 C-18 9 -21 4 -21 -1 Z";
const OIL = "M-17 -2 C-17 -5.4 -8 -6.4 0 -6.4 C8 -6.4 16 -5 24 -3.3 C16 -0.6 8 1.4 0 1.4 C-8 1.4 -17 1 -17 -2 Z";
const LIP = "M-21 -1 C-21 4 -10 3.4 0 3.4 C9 3.4 18 1.2 29 -3";
const FLAME_OUT = "M0 0 C-5.6 -2 -6.2 -10.5 -0.6 -21.5 C1.6 -16 6.2 -9.2 4.6 -3.6 C3.9 -1 2 0 0 0 Z";
const FLAME_IN = "M0.4 -1.2 C-2.6 -2.6 -2.8 -7.2 0.2 -12.4 C1.5 -9.2 3.1 -5.6 2.3 -2.7 C1.9 -1.5 1.1 -1.2 0.4 -1.2 Z";
const DOTS = [-13, -8.5, -4, 0.5, 5, 9.5];

/** The clay body: what sits under the darkness. `gradient` names a clay gradient in the same SVG, if any. */
export function DiyaBody({ gradient }: { gradient?: string }) {
  return (
    <>
      <path d={BODY} fill={gradient ? `url(#${gradient})` : "var(--dy-clay)"} />
      <path d={OIL} fill="var(--dy-clay-deep)" />
      <path className="dy-lip" d={LIP} fill="none" stroke="var(--dy-clay-lit)" strokeWidth="1.2" strokeLinecap="round" />
      {DOTS.map((x, i) => (
        <circle key={x} cx={x} cy={r2(7.4 - Math.abs(x) * 0.08)} r={i % 2 ? 0.75 : 1} fill={i % 2 ? "var(--dy-genda)" : "var(--dy-chalk)"} opacity="0.85" />
      ))}
      <path d="M22.4 -3.4 L25 -5.6" stroke="var(--dy-clay-deep)" strokeWidth="1.3" strokeLinecap="round" />
    </>
  );
}

/** The flame, drawn from its own base at 0,0. */
export function Flame() {
  return (
    <>
      <path d={FLAME_OUT} fill="var(--dy-flame)" />
      <path d={FLAME_IN} fill="var(--dy-flame-core)" />
      <ellipse cx="0.7" cy="-1.3" rx="1.3" ry="1" fill="#6FA8FF" opacity="0.55" />
    </>
  );
}

/** A small standalone diya — event stops, reply choices, the closing. */
export function MiniDiya({ lit = true, flicker = false, className = "", style }: { lit?: boolean; flicker?: boolean; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="-24 -32 64 48" overflow="visible" className={className} style={style} aria-hidden="true" focusable="false">
      {lit ? <circle cx={WICK.x} cy={-12} r="15" fill="var(--dy-flame)" opacity="0.16" /> : null}
      <DiyaBody />
      <g className="dy-mini-flame" data-lit={lit ? "" : undefined} transform={`translate(${WICK.x} ${WICK.y})`}>
        <g className={flicker ? "dy-flicker" : undefined}>
          <Flame />
        </g>
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------- rangoli */

const PETAL = "M0 -24 C18 -40 21 -66 0 -86 C-21 -66 -18 -40 0 -24 Z";
const PETAL_IN = "M0 -34 C9 -44 10 -60 0 -74 C-10 -60 -9 -44 0 -34 Z";
const PETAL_SMALL = "M0 -27 C9 -37 11 -51 0 -62 C-11 -51 -9 -37 0 -27 Z";

/** A top-down rangoli of radius ~122, centred on 0,0 — flat powders with a rice-flour line. */
export function Rangoli() {
  const line = { stroke: "var(--dy-chalk)", strokeWidth: 1.25, vectorEffect: "non-scaling-stroke" as const };
  return (
    <g>
      <circle r="122" fill="var(--dy-r-ground)" />
      {Array.from({ length: 24 }, (_, i) => {
        const a = (i * 15 * Math.PI) / 180;
        return <circle key={`s${i}`} cx={r2(Math.cos(a) * 113)} cy={r2(Math.sin(a) * 113)} r="8.6" fill="var(--dy-r1)" {...line} />;
      })}
      <circle r="104" fill="var(--dy-r3)" {...line} />
      <circle r="88" fill="var(--dy-r-ground)" {...line} />
      <circle r="96" fill="none" stroke="var(--dy-chalk)" strokeWidth="2.6" strokeDasharray="0 7.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      {Array.from({ length: 8 }, (_, i) => (
        <g key={`p${i}`} transform={`rotate(${i * 45 + 22.5})`}>
          <path d={PETAL_SMALL} fill="var(--dy-r3)" {...line} />
        </g>
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <g key={`b${i}`} transform={`rotate(${i * 45})`}>
          <path d={PETAL} fill="var(--dy-r2)" {...line} />
          <path d={PETAL_IN} fill="var(--dy-r1)" {...line} />
        </g>
      ))}
      <circle r="23" fill="var(--dy-r4)" {...line} />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i * 45 * Math.PI) / 180;
        return <circle key={`d${i}`} cx={r2(Math.cos(a) * 17.5)} cy={r2(Math.sin(a) * 17.5)} r="2" fill="var(--dy-chalk)" />;
      })}
      <circle r="11" fill="var(--dy-r2)" {...line} />
      <circle r="4" fill="var(--dy-chalk)" />
    </g>
  );
}

/* ------------------------------------------------------------- bandhanwar */

function Marigold({ x, y, r = 6.2, yellow = false }: { x: number; y: number; r?: number; yellow?: boolean }) {
  const body = yellow ? "var(--dy-genda)" : "var(--dy-marigold)";
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
      <circle r={r} fill="var(--dy-marigold-deep)" />
      <circle r={r - 0.9} fill={body} />
      <circle r={r - 0.5} fill="none" stroke="var(--dy-marigold-deep)" strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="1.3 1.6" />
      <circle r={r * 0.45} fill="none" stroke="var(--dy-marigold-deep)" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="1 1.3" />
      <circle r={r * 0.22} fill="var(--dy-marigold-deep)" opacity="0.6" />
    </g>
  );
}

function MangoLeaf({ x, y, rotate = 0, size = 1 }: { x: number; y: number; rotate?: number; size?: number }) {
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rotate}) scale(${size})`}>
      <path d="M0 0 C7 7 7.5 18 0 27 C-7.5 18 -7 7 0 0 Z" fill="var(--dy-leaf)" />
      <path d="M0 2 L0 24" stroke="var(--dy-leaf-deep)" strokeWidth="0.9" />
    </g>
  );
}

/** Strands hanging from the string: [x as a fraction of the width, number of flowers]. */
export type Strands = [number, number][];

/**
 * A marigold-and-mango-leaf toran across the top, drawn for a given width so
 * the flowers stay round: the parent picks a variant per breakpoint.
 */
export function Bandhanwar({ width, strands, className = "" }: { width: number; strands: Strands; className?: string }) {
  const sag = Math.min(18, width * 0.035);
  const y = (x: number) => 9 + sag * (1 - ((x - width / 2) / (width / 2)) ** 2);
  const step = 14.5;
  const count = Math.floor(width / step) + 2;
  const tallest = Math.max(...strands.map(([, n]) => n));
  const height = 40 + tallest * 12.5 + 30;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMin slice" className={className} aria-hidden="true" focusable="false">
      <path d={`M0 ${y(0)} Q ${width / 2} ${9 + sag * 2} ${width} ${y(width)}`} fill="none" stroke="var(--dy-marigold-deep)" strokeWidth="1" />
      {Array.from({ length: count }, (_, i) => {
        const x = i * step - 4;
        return i % 4 === 2 ? <MangoLeaf key={`l${i}`} x={x} y={y(x) + 2} rotate={(i % 8 === 2 ? 1 : -1) * 6} /> : null;
      })}
      {strands.map(([fraction, n], si) => {
        const x = Math.round(width * fraction);
        const top = y(x);
        return (
          <g key={`st${si}`}>
            <path d={`M${x} ${top} V${top + n * 12.5}`} stroke="var(--dy-marigold-deep)" strokeWidth="0.8" />
            {Array.from({ length: n }, (_, j) => (
              <Marigold key={j} x={x} y={top + 12 + j * 12.5} r={5.4} yellow={(j + si) % 3 === 1} />
            ))}
            <MangoLeaf x={x} y={top + 12 + n * 12.5 - 2} size={0.7} />
          </g>
        );
      })}
      {Array.from({ length: count }, (_, i) => {
        const x = i * step - 4;
        return <Marigold key={`m${i}`} x={x} y={y(x)} yellow={i % 3 === 1} />;
      })}
    </svg>
  );
}
