import type { CSSProperties } from "react";
import { BULBS } from "./config";

/**
 * Silver Screen's drawn pieces: the marquee bulbs, the pelmet's deco fan,
 * the seat backs, the film reel and the textures. All decorative (aria-hidden).
 */

const svgUrl = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

/** Film grain for the screen and the velvet. */
export const GRAIN = svgUrl(
  `<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='180' height='180' filter='url(%23n)' opacity='0.5'/></svg>`,
);

/** One sprocket hole per tile, for the film clippings' rails — holes show the projector light. */
export function sprocketTile(color: string): string {
  return svgUrl(
    `<svg xmlns='http://www.w3.org/2000/svg' width='14' height='18' viewBox='0 0 14 18'><rect x='3' y='5' width='8' height='8' rx='1.6' fill='${color}'/></svg>`,
  );
}

/**
 * The bulbs around the "Now showing" sign, numbered clockwise from the top-left
 * corner so the chase runs round the frame. --i orders the switch-on, --p is the
 * chase phase (three bulbs to a step).
 */
export function Bulbs() {
  const { across, down } = BULBS;
  const spots: { x: number; y: number }[] = [];
  for (let i = 0; i < across; i++) spots.push({ x: (i / (across - 1)) * 100, y: 0 });
  for (let i = 1; i <= down; i++) spots.push({ x: 100, y: (i / (down + 1)) * 100 });
  for (let i = across - 1; i >= 0; i--) spots.push({ x: (i / (across - 1)) * 100, y: 100 });
  for (let i = down; i >= 1; i--) spots.push({ x: 0, y: (i / (down + 1)) * 100 });

  return (
    <div className="ss-bulbs" aria-hidden="true">
      {spots.map((s, i) => (
        <span key={i} className="ss-bulb" style={{ left: `${s.x}%`, top: `${s.y}%`, "--i": i, "--p": i % 3 } as CSSProperties} />
      ))}
    </div>
  );
}

/** The deco fan on the pelmet — a half sunburst the initials sit in. */
export function Fan({ className = "" }: { className?: string }) {
  const rays = Array.from({ length: 11 }, (_, i) => {
    const a = Math.PI + (i + 1) * (Math.PI / 12);
    return { x1: 60 + Math.cos(a) * 30, y1: 58 + Math.sin(a) * 30, x2: 60 + Math.cos(a) * 52, y2: 58 + Math.sin(a) * 52 };
  });
  return (
    <svg viewBox="0 0 120 62" className={className} aria-hidden="true">
      <path d="M4 58 A56 56 0 0 1 116 58 Z" fill="var(--ss-velvet-deep)" />
      <path d="M4 58 A56 56 0 0 1 116 58" fill="none" stroke="var(--ss-brass)" strokeWidth="1.6" />
      <path d="M10 58 A50 50 0 0 1 110 58" fill="none" stroke="var(--ss-brass)" strokeWidth="0.8" strokeDasharray="0 3.2" strokeLinecap="round" />
      {rays.map((r, i) => (
        <line key={i} x1={r.x1.toFixed(2)} y1={r.y1.toFixed(2)} x2={r.x2.toFixed(2)} y2={r.y2.toFixed(2)} stroke="var(--ss-brass)" strokeWidth={i % 2 ? 0.7 : 1.3} />
      ))}
      <path d="M30 58 A30 30 0 0 1 90 58 Z" fill="var(--ss-velvet)" stroke="var(--ss-brass)" strokeWidth="1.2" />
      <line x1="0" y1="58.5" x2="120" y2="58.5" stroke="var(--ss-brass)" strokeWidth="1.4" />
    </svg>
  );
}

/** Two rows of seat backs seen from behind, the screen's light catching their tops. */
export function Seats({ className = "" }: { className?: string }) {
  return (
    <svg className={className} preserveAspectRatio="none" viewBox="0 0 400 64" aria-hidden="true">
      <defs>
        <pattern id="ss-seat-back" width="40" height="64" patternUnits="userSpaceOnUse" x="20">
          <path d="M5 64 V22 Q5 12 15 12 H25 Q35 12 35 22 V64 Z" fill="var(--ss-house-lit)" />
          <path d="M8 16 Q12 13.5 20 13.5 Q28 13.5 32 16" fill="none" stroke="var(--ss-velvet-lit)" strokeOpacity="0.45" strokeWidth="1.2" />
        </pattern>
        <pattern id="ss-seat-front" width="48" height="64" patternUnits="userSpaceOnUse">
          <path d="M4 64 V36 Q4 24 16 24 H32 Q44 24 44 36 V64 Z" fill="var(--ss-house-deep)" />
          <path d="M8 28.5 Q14 25.5 24 25.5 Q34 25.5 40 28.5" fill="none" stroke="var(--ss-velvet-lit)" strokeOpacity="0.55" strokeWidth="1.4" />
        </pattern>
      </defs>
      <rect width="400" height="64" fill="url(#ss-seat-back)" />
      <rect width="400" height="64" fill="url(#ss-seat-front)" />
    </svg>
  );
}

/** A film reel in brass line, for the closing. */
export function Reel({ className = "" }: { className?: string }) {
  const holes = Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
    return { cx: 50 + Math.cos(a) * 25, cy: 50 + Math.sin(a) * 25 };
  });
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <circle cx="50" cy="50" r="46" fill="none" stroke="var(--ss-brass)" strokeWidth="2" />
      <circle cx="50" cy="50" r="41" fill="none" stroke="var(--ss-brass)" strokeWidth="0.8" strokeDasharray="0 3" strokeLinecap="round" />
      {holes.map((h, i) => (
        <circle key={i} cx={h.cx.toFixed(2)} cy={h.cy.toFixed(2)} r="9.5" fill="none" stroke="var(--ss-brass)" strokeWidth="1.6" />
      ))}
      <circle cx="50" cy="50" r="6" fill="var(--ss-brass)" />
      <circle cx="50" cy="50" r="2.2" fill="var(--ss-house)" />
    </svg>
  );
}
