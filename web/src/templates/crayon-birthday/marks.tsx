import type { CSSProperties } from "react";
import { seeded } from "../kit/random";
import { line, scribble, smooth, wobblyCircle, type Pt } from "./drawing";

/**
 * The page's small crayon marks and stickers. Everything here is static —
 * only the picture draws itself — and seeded, so server and browser agree.
 * Crayon marks use the wax filter (`wax` is its id); stickers are printed
 * vinyl, so they are flat colour with a white die-cut edge instead.
 */

/** A wobbly underline under a heading, a little longer than a child means it to be. */
export function Underline({ color, seed, wax, className = "" }: { color: string; seed: number; wax: string; className?: string }) {
  const rnd = seeded(seed);
  const pts: Pt[] = [];
  for (let i = 0; i <= 8; i++) pts.push([4 + i * 26.5, 8 + (rnd() - 0.5) * 5 + (i === 8 ? -2 : 0)]);
  const back: Pt[] = [
    [214, 9 + rnd() * 2],
    [150, 12 + rnd() * 2],
    [70, 11 + rnd() * 2],
    [26, 13],
  ];
  return (
    <svg viewBox="0 0 220 18" className={`cr-underline ${className}`} aria-hidden="true" focusable="false">
      <g filter={`url(#${wax})`} fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round">
        <path d={smooth(pts)} strokeWidth={4.2} />
        <path d={smooth(back)} strokeWidth={3} opacity={0.85} />
      </g>
    </svg>
  );
}

/** A crayon ring around something — the day on an event card, like a date circled on a calendar. */
export function Ring({ color, seed, wax, className = "" }: { color: string; seed: number; wax: string; className?: string }) {
  const rnd = seeded(seed);
  return (
    <svg viewBox="0 0 100 80" className={className} aria-hidden="true" focusable="false" preserveAspectRatio="none">
      <g filter={`url(#${wax})`} fill="none" stroke={color} strokeLinecap="round">
        <path d={wobblyCircleWide(50, 41, 42, 32, rnd)} strokeWidth={3.6} />
      </g>
    </svg>
  );
}

function wobblyCircleWide(cx: number, cy: number, rx: number, ry: number, rnd: () => number): string {
  const pts: Pt[] = [];
  const start = -2.2 + rnd() * 0.4;
  for (let i = 0; i <= 20; i++) {
    const a = start + (i / 20) * (Math.PI * 2 + 0.5);
    const k = 0.95 + rnd() * 0.08;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return smooth(pts);
}

/** Colouring-in behind a number: back-and-forth strokes that don't quite stay inside the box. */
export function Scribble({ color, seed, wax, className = "" }: { color: string; seed: number; wax: string; className?: string }) {
  const rnd = seeded(seed);
  const tilt = (rnd() - 0.5) * 6;
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true" focusable="false" preserveAspectRatio="none">
      <g filter={`url(#${wax})`} fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round">
        <path d={scribble(8, 92, (x) => 10 + tilt * (x / 100), (x) => 90 - tilt * (x / 100), 4.2, rnd)} strokeWidth={7} opacity={0.42} />
        <path d={scribble(12, 90, () => 16, () => 86, 6.5, rnd)} strokeWidth={5} opacity={0.3} transform="rotate(90 50 50)" />
      </g>
    </svg>
  );
}

/** A tick, drawn in crayon when an RSVP answer is chosen (the CSS runs it with stroke-dashoffset). */
export function Tick({ color, wax }: { color: string; wax: string }) {
  return (
    <svg viewBox="0 0 32 32" className="cr-tick" aria-hidden="true" focusable="false">
      <g filter={`url(#${wax})`} fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round">
        <path d={line([[5, 17], [12.5, 25], [28, 5]])} strokeWidth={4.4} pathLength={1} className="cr-tick-path" />
      </g>
    </svg>
  );
}

/** A smiling sun, the child's sign-off at the end of the page. */
export function SmallSun({ seed, wax, sun, rays }: { seed: number; wax: string; sun: string; rays: string }) {
  const rnd = seeded(seed);
  const raysD = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2;
    return line([
      [50 + Math.cos(a) * 27, 50 + Math.sin(a) * 27],
      [50 + Math.cos(a) * (37 + rnd() * 5), 50 + Math.sin(a) * (37 + rnd() * 5)],
    ]);
  }).join(" ");
  return (
    <svg viewBox="0 0 100 100" className="cr-small-sun" aria-hidden="true" focusable="false">
      <g filter={`url(#${wax})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={scribble(33, 67, (x) => 50 - Math.sqrt(Math.max(0, 289 - (x - 50) ** 2)) * 0.9, (x) => 50 + Math.sqrt(Math.max(0, 289 - (x - 50) ** 2)) * 0.9, 4, rnd)} stroke={sun} strokeWidth={4} opacity={0.8} />
        <path d={wobblyCircle(50, 50, 20, rnd)} stroke={rays} strokeWidth={3.4} />
        <path d={raysD} stroke={rays} strokeWidth={3.2} />
        <path d="M43 46 v0.4 M57 46 v0.4" stroke="#2b2b33" strokeWidth={4} />
        <path d={smooth([[42, 54], [50, 60], [58, 54]])} stroke="#2b2b33" strokeWidth={2.8} />
      </g>
    </svg>
  );
}

/** A printed star sticker with its white die-cut edge, stuck on slightly crooked. */
export function StarSticker({ color, rotate = -8, className = "", style }: { color: string; rotate?: number; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="-4 -4 32 32" className={`cr-sticker ${className}`} style={{ rotate: `${rotate}deg`, ...style }} aria-hidden="true" focusable="false">
      <path
        d="M12 1.2 L15.1 8.3 L22.8 8.9 L16.9 13.9 L18.8 21.5 L12 17.4 L5.2 21.5 L7.1 13.9 L1.2 8.9 L8.9 8.3 Z"
        fill={color}
        stroke="#fff"
        strokeWidth={3.2}
        strokeLinejoin="round"
        paintOrder="stroke"
      />
      <path d="M8.5 9.6 L10.4 9.4" stroke="#fff" strokeOpacity={0.7} strokeWidth={1.2} strokeLinecap="round" />
    </svg>
  );
}

/** A round smiley sticker. */
export function SmileySticker({ color, rotate = 10, className = "", style }: { color: string; rotate?: number; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="-3 -3 30 30" className={`cr-sticker ${className}`} style={{ rotate: `${rotate}deg`, ...style }} aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="11" fill={color} stroke="#fff" strokeWidth={3} paintOrder="stroke" />
      <circle cx="8.4" cy="9.6" r="1.4" fill="#23263A" />
      <circle cx="15.6" cy="9.6" r="1.4" fill="#23263A" />
      <path d="M7 14 Q12 19 17 14" fill="none" stroke="#23263A" strokeWidth={1.6} strokeLinecap="round" />
    </svg>
  );
}

/** A crayon from the box, printed on the drawing book's cover. */
export function CoverCrayon({ color, x }: { color: string; x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M2 18 L2 64 Q2 67 5 67 L15 67 Q18 67 18 64 L18 18 Z" fill={color} />
      <path d="M2 18 L7 6 L10 1 L13 6 L18 18 Z" fill={color} />
      <path d="M2 26 H18 M2 56 H18" stroke="#fff" strokeOpacity={0.55} strokeWidth={2} />
      <path d="M7 6 L10 1 L13 6 Z" fill="#000" fillOpacity={0.18} />
    </g>
  );
}
