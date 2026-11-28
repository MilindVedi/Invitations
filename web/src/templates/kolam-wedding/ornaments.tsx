/**
 * Kolam's artwork — inline SVG drawn in code, coloured by the palette, so it
 * stays crisp at any size and recolours with the theme. Server-safe (no hooks).
 */

import type { ReactNode } from "react";
import { seeded } from "../kit/random";
import type { KolamPalette } from "./config";
import { SMALL_KOLAM } from "./kolam";

const uri = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

/**
 * The korvai — the saree's woven border — as a repeating tile. Vertical: the
 * band on the left edge with temple teeth (koyil karai) pointing into the body;
 * the right edge flips it. Horizontal: the same band laid across, teeth down.
 */
export function korvaiTile(p: KolamPalette, direction: "vertical" | "horizontal"): string {
  // Drawn vertical in a 24 × 32 tile; the horizontal tile rotates it.
  const body = `
    <rect x="0" y="0" width="15" height="32" fill="${p.korvai}"/>
    <path d="M15 0 L22.5 8 L15 16 L22.5 24 L15 32 Z" fill="${p.korvai}"/>
    <path d="M15 0 L22.5 8 L15 16 L22.5 24 L15 32" fill="none" stroke="${p.korvaiZari}" stroke-width="0.9" stroke-linejoin="round"/>
    <path d="M17.2 5.6 L19.6 8 L17.2 10.4 Z M17.2 21.6 L19.6 24 L17.2 26.4 Z" fill="${p.korvaiZari}"/>
    <rect x="2.2" y="0" width="0.8" height="32" fill="${p.korvaiZari}"/>
    <rect x="12.4" y="0" width="0.6" height="32" fill="${p.korvaiZari}"/>
    <rect x="13.8" y="0" width="0.6" height="32" fill="${p.korvaiZari}"/>
    <path d="M7.6 4.5 C10.6 6 10.6 10.5 7.6 12.4 C5.6 13.6 4.6 11.2 6.4 10 C7.6 9.2 8.4 7.4 7.6 4.5 Z" fill="${p.korvaiZari}" opacity="0.9"/>
    <path d="M7.6 20.5 C10.6 22 10.6 26.5 7.6 28.4 C5.6 29.6 4.6 27.2 6.4 26 C7.6 25.2 8.4 23.4 7.6 20.5 Z" fill="${p.korvaiZari}" opacity="0.9"/>`;
  if (direction === "vertical") {
    return uri(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 32' width='24' height='32'>${body}</svg>`);
  }
  return uri(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 24' width='32' height='24'><g transform='translate(32 0) rotate(90)'>${body}</g></svg>`);
}

/** Pulli buttas — four zari dots, the seed of a kolam — scattered on the silk body. */
export function buttaTile(p: KolamPalette): string {
  const dots = (x: number, y: number) =>
    [
      [0, -2.2],
      [2.2, 0],
      [0, 2.2],
      [-2.2, 0],
    ]
      .map(([dx, dy]) => `<circle cx='${x + dx}' cy='${y + dy}' r='0.85' fill='${p.zari}'/>`)
      .join("");
  return uri(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64' width='64' height='64'><g opacity='0.22'>${dots(16, 16)}${dots(48, 48)}</g></svg>`);
}

/** A speckle mask: rice flour is a powder, not ink. Used as a static CSS mask on the kolam line. */
export const FLOUR_GRAIN = uri(
  `<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='1.1' numOctaves='2' seed='7'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -3.2 2.75'/></filter><rect width='160' height='160' filter='url(#g)'/></svg>`,
);

/**
 * A string of jasmine (malli) — buds packed tight along the thread, facing
 * alternately up and down, with an orange kanakambaram every so often. The divider.
 */
export function JasmineString({ seed = 1, className = "" }: { seed?: number; className?: string }) {
  const rand = seeded(seed * 7919);
  const W = 200;
  const sag = 5;
  const y = (x: number) => 9 + sag * Math.sin((Math.PI * x) / W);
  const outline = "color-mix(in oklab, var(--kl-thread) 28%, transparent)";
  const buds: ReactNode[] = [];
  let i = 0;
  for (let x = 6; x < W - 5; x += 4.4, i++) {
    const yy = y(x);
    if (i % 11 === 5) {
      buds.push(
        <g key={i} transform={`translate(${x.toFixed(1)} ${yy.toFixed(1)}) rotate(${(rand() * 40).toFixed(0)})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="0" cy="-2.6" rx="1.7" ry="2.6" fill="var(--kl-kanakambaram)" transform={`rotate(${a})`} />
          ))}
          <circle r="1" fill="var(--kl-zari)" />
        </g>,
      );
      continue;
    }
    const up = i % 2 === 0;
    const tilt = (up ? 180 : 0) + (rand() - 0.5) * 34;
    const len = 6.2 + rand() * 1.8;
    buds.push(
      <g key={i} transform={`translate(${x.toFixed(1)} ${yy.toFixed(1)}) rotate(${tilt.toFixed(1)})`}>
        <path
          d={`M0 0.4 C-0.8 1.6 -2.3 ${(len * 0.58).toFixed(1)} 0 ${len.toFixed(1)} C2.3 ${(len * 0.58).toFixed(1)} 0.8 1.6 0 0.4 Z`}
          fill="var(--kl-jasmine)"
          stroke={outline}
          strokeWidth="0.35"
        />
        <path d="M-0.8 0.1 L0 1.7 L0.8 0.1" fill="none" stroke="var(--kl-leaf)" strokeWidth="0.8" strokeLinecap="round" />
      </g>,
    );
  }
  return (
    <svg viewBox={`0 0 ${W} 22`} className={`kl-jasmine ${className}`} aria-hidden="true" focusable="false">
      <path d={`M0 9 Q${W / 2} ${9 + sag * 2} ${W} 9`} fill="none" stroke="var(--kl-leaf-deep)" strokeWidth="0.7" />
      {buds}
    </svg>
  );
}

/**
 * Mango leaves on a rope over the doorway — the step from the threshold into
 * the house. One swag per tile, repeated across, so the leaves keep their
 * shape at any width.
 */
export function thoranamTile(p: KolamPalette): string {
  const W = 150;
  const rope = (x: number) => 6 + 9 * Math.sin((Math.PI * x) / W);
  const leaves = Array.from({ length: 8 }, (_, i) => {
    const x = 9 + i * 18.8;
    const len = 30 + ((i * 5) % 7) + (i % 2 ? 0 : 5);
    const tilt = (x - W / 2) * -0.12 + (i % 2 ? 4 : -4);
    const fill = i % 2 ? p.leafDeep : p.leaf;
    return `<g transform='translate(${x.toFixed(1)} ${rope(x).toFixed(1)}) rotate(${tilt.toFixed(1)})'><path d='M0 0 C6.6 ${(len * 0.22).toFixed(1)} 7 ${(len * 0.62).toFixed(1)} 0 ${len} C-7 ${(len * 0.62).toFixed(1)} -6.6 ${(len * 0.22).toFixed(1)} 0 0 Z' fill='${fill}'/><path d='M0 1.5 L0 ${len - 3}' stroke='${p.jasmine}' stroke-opacity='0.4' stroke-width='0.6'/></g>`;
  }).join("");
  const ropePath = `M0 6 Q${W / 2} 24 ${W} 6`;
  return uri(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${W} 54' width='${W}' height='54'>${leaves}<path d='${ropePath}' fill='none' stroke='#B98A2C' stroke-width='2.2'/><path d='${ropePath}' fill='none' stroke='#6E4C16' stroke-width='2.2' stroke-dasharray='1.4 2.6'/><circle cx='0' cy='6' r='4.2' fill='${p.kanakambaram}'/><circle cx='${W}' cy='6' r='4.2' fill='${p.kanakambaram}'/><circle cx='0' cy='6' r='1.6' fill='${p.zari}'/><circle cx='${W}' cy='6' r='1.6' fill='${p.zari}'/></svg>`,
  );
}

/**
 * A brass kuthuvilakku — the standing lamp lit at every Tamil wedding. Brass
 * is brass in every palette; the five flames are the only warm light.
 */
export function Lamp({ className = "", lit = true }: { className?: string; lit?: boolean }) {
  const brass = "#C99A3A";
  const brassLit = "#EBC777";
  const brassDeep = "#7E5A1E";
  const flames = [-26, -13, 0, 13, 26];
  return (
    <svg viewBox="0 0 120 230" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="kl-brass" x1="0" x2="1">
          <stop offset="0" stopColor={brassDeep} />
          <stop offset="0.42" stopColor={brassLit} />
          <stop offset="0.6" stopColor={brass} />
          <stop offset="1" stopColor={brassDeep} />
        </linearGradient>
        <radialGradient id="kl-glow">
          <stop offset="0" stopColor="#FFD58A" stopOpacity="0.55" />
          <stop offset="1" stopColor="#FFB347" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="kl-flame" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#F07A2A" />
          <stop offset="0.5" stopColor="#FFC24A" />
          <stop offset="1" stopColor="#FFF4C8" />
        </linearGradient>
      </defs>
      {lit ? <ellipse cx="60" cy="58" rx="58" ry="40" fill="url(#kl-glow)" /> : null}
      {/* finial: a small swan (annam) on a bud */}
      <path d="M60 6 C64 6 66 9 64.5 12 C63.5 14 61 14.5 60.5 17 L60.5 24 L59.5 24 L59.5 17 C59 15 57 14 57.5 11.5 C58 9 58 6 60 6 Z" fill="url(#kl-brass)" />
      <path d="M64.5 9.5 L69 10.5 L64.6 11.6 Z" fill={brassDeep} />
      <ellipse cx="60" cy="27" rx="5" ry="3.4" fill="url(#kl-brass)" />
      <rect x="58.6" y="29" width="2.8" height="30" fill="url(#kl-brass)" />
      {/* the oil bowl with five spouts */}
      <path d="M22 62 C30 58 40 60 46 63 C50 60 54 59 60 59 C66 59 70 60 74 63 C80 60 90 58 98 62 C96 70 86 76 74 78 L46 78 C34 76 24 70 22 62 Z" fill="url(#kl-brass)" />
      <path d="M30 66 C44 72 76 72 90 66" fill="none" stroke={brassDeep} strokeWidth="0.8" opacity="0.6" />
      <ellipse cx="60" cy="81" rx="15" ry="4" fill="url(#kl-brass)" />
      {/* stem with knops */}
      <rect x="56" y="84" width="8" height="98" rx="2" fill="url(#kl-brass)" />
      {[96, 126, 158].map((y) => (
        <ellipse key={y} cx="60" cy={y} rx="9" ry="4.2" fill="url(#kl-brass)" />
      ))}
      <ellipse cx="60" cy="140" rx="6.5" ry="9" fill="url(#kl-brass)" />
      {/* foot */}
      <path d="M44 186 C50 182 70 182 76 186 L84 200 C92 204 96 210 96 214 L24 214 C24 210 28 204 36 200 Z" fill="url(#kl-brass)" />
      <ellipse cx="60" cy="214" rx="40" ry="6" fill="url(#kl-brass)" />
      <ellipse cx="60" cy="186" rx="16" ry="4" fill="url(#kl-brass)" />
      {lit
        ? flames.map((dx) => (
            <path
              key={dx}
              d={`M${60 + dx} ${46 + Math.abs(dx) * 0.38} c-3.4 4 -3.8 8.6 0 11.4 c3.8 -2.8 3.4 -7.4 0 -11.4 Z`}
              transform={`rotate(${dx * 0.9} ${60 + dx} ${58 + Math.abs(dx) * 0.2})`}
              fill="url(#kl-flame)"
            />
          ))
        : null}
    </svg>
  );
}

/** A small finished kolam (3 × 4 dots, one line) — the closing signature. */
export function KolamMark({ className = "" }: { className?: string }) {
  const k = SMALL_KOLAM;
  return (
    <svg viewBox={`-1 -1 ${k.cols * 2 + 2} ${k.rows * 2 + 2}`} className={className} aria-hidden="true" focusable="false">
      {k.dots.map(([x, y]) => (
        <circle key={`${x},${y}`} cx={x} cy={y} r="0.17" fill="currentColor" />
      ))}
      <path d={k.d} fill="none" stroke="currentColor" strokeWidth="0.13" strokeLinecap="round" />
    </svg>
  );
}

/** One pulli circled by its loop — the story's marker. */
export function Pulli({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true" focusable="false">
      <circle cx="10" cy="10" r="1.7" fill="currentColor" />
      <path d="M10 3.2 C14.6 3.2 16.8 6.6 16.8 10 C16.8 13.4 14.6 16.8 10 16.8 C5.4 16.8 3.2 13.4 3.2 10 C3.2 6.6 5.4 3.2 10 3.2 Z" fill="none" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  );
}
