import type { CSSProperties } from "react";
import { COPY } from "./config";
import type { PostmarkData } from "./model";

/**
 * The postal furniture: the printed stamp, the round postmark and its wavy
 * cancellation lines. Plain SVG, no hooks — ids come in as `uid` so the
 * postmark's text paths stay unique on a page with several of them.
 */

/** An almond-shaped leaf from base (bx, by) to tip (tx, ty), `w` wide at its middle. */
function leaf(bx: number, by: number, tx: number, ty: number, w: number): string {
  const mx = (bx + tx) / 2;
  const my = (by + ty) / 2;
  const len = Math.hypot(tx - bx, ty - by);
  const nx = (-(ty - by) / len) * w;
  const ny = ((tx - bx) / len) * w;
  const f = (n: number) => n.toFixed(1);
  return `M${bx} ${by} Q${f(mx + nx)} ${f(my + ny)} ${tx} ${ty} Q${f(mx - nx)} ${f(my - ny)} ${bx} ${by} Z`;
}

const LEAVES: [number, number][] = [
  [14, 26],
  [22, 15],
  [58, 15],
  [66, 26],
];

/** The stamp printed on the card: a kalash with mango leaves and a coconut, in one ink, perforated edge. */
export function Stamp({ className = "" }: { className?: string }) {
  return (
    <span className={`ch-stamp ${className}`} aria-hidden="true">
      <svg viewBox="0 0 80 96" className="ch-stamp-art" focusable="false">
        <rect x="3" y="3" width="74" height="90" className="ch-stamp-frame" />
        {/* mango leaves fanned behind the coconut */}
        {LEAVES.map(([tx, ty], i) => (
          <path key={i} d={leaf(40, 36, tx, ty, 4.2)} className="ch-stamp-fill" />
        ))}
        {/* coconut */}
        <ellipse cx="40" cy="27" rx="7.5" ry="8.5" className="ch-stamp-alt" />
        {/* the pot */}
        <path d="M30 36 H50 L48 40 C58 44 61 52 59 60 C57 69 49 74 40 74 C31 74 23 69 21 60 C19 52 22 44 32 40 Z" className="ch-stamp-fill" />
        <path d="M24 55 H56" className="ch-stamp-line" />
        <path d="M23.5 60 H56.5" className="ch-stamp-line" />
        <circle cx="40" cy="48" r="2.4" className="ch-stamp-alt" />
        <text x="40" y="87" textAnchor="middle" className="ch-stamp-word">
          {COPY.stampWord}
        </text>
      </svg>
    </span>
  );
}

/**
 * A round date stamp: double ring, the post office along the top, the time
 * along the bottom, the date across the middle. The ink is roughened with a
 * small turbulence filter so it reads as rubber on paper, not a vector.
 */
export function Postmark({ data, uid, className = "", style }: { data: PostmarkData; uid: string; className?: string; style?: CSSProperties }) {
  const top = `${uid}-top`;
  const bottom = `${uid}-bot`;
  const ink = `${uid}-ink`;
  return (
    <svg viewBox="0 0 120 120" className={`ch-postmark ${className}`} style={style} aria-hidden="true" focusable="false">
      <defs>
        <path id={top} d="M 19 60 A 41 41 0 0 1 101 60" />
        <path id={bottom} d="M 13 60 A 47 47 0 0 0 107 60" />
        <filter id={ink} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.75" result="speckle" />
          <feComposite in="SourceGraphic" in2="speckle" operator="in" result="speckled" />
          <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="1" seed="3" result="warp" />
          <feDisplacementMap in="speckled" in2="warp" scale="2.2" />
        </filter>
      </defs>
      <g filter={`url(#${ink})`} className="ch-postmark-ink">
        <circle cx="60" cy="60" r="55" className="ch-pm-ring" strokeWidth="2.6" />
        <circle cx="60" cy="60" r="36" className="ch-pm-ring" strokeWidth="1.6" />
        <text className="ch-pm-arc" textAnchor="middle">
          <textPath href={`#${top}`} startOffset="50%">
            {data.office}
          </textPath>
        </text>
        <text className="ch-pm-arc" textAnchor="middle">
          <textPath href={`#${bottom}`} startOffset="50%">
            {data.time}
          </textPath>
        </text>
        <path d="M28 49 H92 M28 71 H92" className="ch-pm-rule" />
        <text x="60" y="63" textAnchor="middle" className="ch-pm-date">
          {data.dayMonth}
        </text>
        <text x="60" y="81" textAnchor="middle" className="ch-pm-year">
          {data.year}
        </text>
      </g>
    </svg>
  );
}

/** The wavy bars a franking machine runs across the stamp beside the ring. */
export function Cancellation({ className = "" }: { className?: string }) {
  const wave = (y: number) => `M0 ${y} q 7.5 -5 15 0 t 15 0 t 15 0 t 15 0 t 15 0 t 15 0 t 15 0 t 15 0`;
  return (
    <svg viewBox="0 0 120 50" className={`ch-cancel ${className}`} aria-hidden="true" focusable="false">
      {[8, 19, 30, 41].map((y) => (
        <path key={y} d={wave(y)} />
      ))}
    </svg>
  );
}
