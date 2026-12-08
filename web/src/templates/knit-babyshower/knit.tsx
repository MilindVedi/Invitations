import type { CSSProperties } from "react";
import { seeded } from "../kit/random";
import { CAST_ON_ROWS, COLS, ROWS, type Stitch } from "./chart";

/**
 * The sweater on the needles. Drawn from the chart (chart.ts):
 *
 * - every row is its own HTML layer holding a thin SVG strip, so the reveal
 *   (each row sliding off the needle, scaleX + opacity) runs on the
 *   compositor — the stitches are rasterised once, never repainted per frame;
 * - a knit stitch is a V of two fat round-capped strokes, with a thin light
 *   line down one leg and a dark one down the other for the twist of the
 *   wool; purl stitches (ribbing) are short horizontal bumps; the darker gap
 *   behind the stitches keeps the ground from showing through;
 * - the working needles ride up with the knitting, then are put away stuck
 *   in the ball of wool beside the sweater.
 *
 * No filters, no masks. Pure markup: the stage in stage.tsx and knit.css
 * decide what is visible and what moves.
 */

const SW = 10;
const SH = 9;
/** The whole picture, in stitch units: needles poke above, the ball sits under the right sleeve. */
const VB = { x: -14, y: -30, w: 438, h: 380 };
/** Each row strip extends a little above and below its stitches (V tips dip into the row below). */
const PAD = 2.5;

const pct = (n: number) => `${(n * 100).toFixed(3)}%`;
const top = (r: number) => (ROWS - 1 - r) * SH;

function rowPaths(row: Stitch[], y: number, rand: () => number) {
  const legs: Record<"w" | "m", string[]> = { w: [], m: [] };
  const purls: string[] = [];
  const lit: string[] = [];
  const dark: string[] = [];
  const gaps: [number, number][] = [];
  let run: number | null = null;

  row.forEach((stitch, c) => {
    if (stitch === null) {
      if (run !== null) gaps.push([run, c - 1]);
      run = null;
      return;
    }
    if (run === null) run = c;
    // A hand-knitted row is never quite even.
    const j = (rand() - 0.5) * 0.7;
    const x = c * SW + j;
    const t = y + 1.6 + (rand() - 0.5) * 0.5;
    const b = y + 8.4;
    if (stitch === "p") {
      purls.push(`M${(x + 2.6).toFixed(1)} ${(y + 4.6).toFixed(1)}h4.8`);
      return;
    }
    const colour = stitch === "m" ? "m" : "w";
    legs[colour].push(`M${(x + 2.4).toFixed(1)} ${t.toFixed(1)}L${(x + 5).toFixed(1)} ${b}L${(x + 7.6).toFixed(1)} ${t.toFixed(1)}`);
    lit.push(`M${(x + 2.1).toFixed(1)} ${(t + 0.5).toFixed(1)}L${(x + 4.1).toFixed(1)} ${(b - 1.6).toFixed(1)}`);
    dark.push(`M${(x + 8.3).toFixed(1)} ${(t + 0.9).toFixed(1)}L${(x + 6.4).toFixed(1)} ${(b - 0.8).toFixed(1)}`);
  });
  if (run !== null) gaps.push([run, row.length - 1]);
  return { legs, purls, lit, dark, gaps };
}

export function Sweater({ chart, seed, label }: { chart: Stitch[][]; seed: number; label: string }) {
  const rand = seeded(seed);
  const castOnTop = top(CAST_ON_ROWS - 1);

  return (
    <figure className="kn-sweater" role="img" aria-label={label}>
      <div className="kn-rows" aria-hidden="true">
        {chart.map((row, r) => {
          const y = top(r);
          const { legs, purls, lit, dark, gaps } = rowPaths(row, y, rand);
          if (gaps.length === 0) return null;
          const from = gaps[0][0];
          const to = gaps[gaps.length - 1][1];
          // Rows are worked back and forth: odd rows travel the other way.
          const originCol = r % 2 === 0 ? from : to + 1;
          const style = {
            left: 0,
            width: "100%",
            top: pct((y - PAD - VB.y) / VB.h),
            height: pct((SH + PAD * 2) / VB.h),
            "--r": Math.max(0, r - CAST_ON_ROWS),
            transformOrigin: `${(((originCol * SW - VB.x) / VB.w) * 100).toFixed(2)}% 50%`,
          } as CSSProperties;
          return (
            <div key={r} className={`kn-row ${r < CAST_ON_ROWS ? "kn-row-cast" : ""}`} style={style}>
              <svg viewBox={`${VB.x} ${y - PAD} ${VB.w} ${SH + PAD * 2}`} preserveAspectRatio="none" focusable="false">
                {gaps.map(([a, b]) => (
                  <rect key={a} className="kn-gap" x={a * SW + 0.6} y={y + 0.4} width={(b - a + 1) * SW - 1.2} height={SH + 0.4} rx={1.5} />
                ))}
                {purls.length ? <path className="kn-purl" d={purls.join("")} /> : null}
                {legs.w.length ? <path className="kn-leg kn-leg-w" d={legs.w.join("")} /> : null}
                {legs.m.length ? <path className="kn-leg kn-leg-m" d={legs.m.join("")} /> : null}
                {lit.length ? <path className="kn-lit" d={lit.join("")} /> : null}
                {dark.length ? <path className="kn-dark" d={dark.join("")} /> : null}
              </svg>
            </div>
          );
        })}
      </div>

      <div className="kn-needles" style={{ "--kn-from": pct(castOnTop / VB.h) } as CSSProperties} aria-hidden="true">
        <svg viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} focusable="false">
          {/* The needle holding the live stitches, along the top edge of the knitting. */}
          <line className="kn-needle" x1={-4} y1={-1} x2={COLS * SW + 4} y2={-1} />
          <circle className="kn-knob" cx={-6} cy={-1} r={5.5} />
          {/* The working needle, crossing at the right end. */}
          <g className="kn-working">
            <line className="kn-needle" x1={COLS * SW + 6} y1={-26} x2={COLS * SW - 70} y2={14} />
            <circle className="kn-knob" cx={COLS * SW + 8} cy={-27} r={5.5} />
          </g>
        </svg>
      </div>

      <div className="kn-basket" aria-hidden="true">
        <svg viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} focusable="false">
          <path className="kn-strand kn-rest" d="M346 296C336 290 330 276 322 268" />
          <Ball cx={399} cy={330} r={17} wool="m" />
          <g className="kn-rest">
            <line className="kn-needle" x1={340} y1={244} x2={388} y2={338} />
            <circle className="kn-knob" cx={338} cy={241} r={5.5} />
            <line className="kn-needle" x1={406} y1={242} x2={352} y2={338} />
            <circle className="kn-knob" cx={407} cy={239} r={5.5} />
          </g>
          <Ball cx={369} cy={310} r={31} wool="w" />
        </svg>
      </div>
    </figure>
  );
}

/** A ball of wool: a disc wrapped in a few strands, all inside the circle. */
export function Ball({ cx, cy, r, wool }: { cx: number; cy: number; r: number; wool: "w" | "m" }) {
  const strands: string[] = [];
  // Three bands of wraps at different angles; each wrap is a chord across
  // the disc, bowed a little as if it ran round the back of a sphere.
  for (const [angle, offsets] of [
    [-0.35, [-0.55, -0.35, -0.15]],
    [0.4, [0.05, 0.25, 0.45, 0.65]],
    [1.15, [-0.7, -0.5, -0.3]],
  ] as const) {
    const ux = Math.cos(angle * Math.PI);
    const uy = Math.sin(angle * Math.PI);
    for (const o of offsets) {
      const half = Math.sqrt(1 - o * o) * r * 0.94;
      const ox = cx - uy * o * r;
      const oy = cy + ux * o * r;
      const bow = o * r * 0.28;
      const x1 = ox - ux * half;
      const y1 = oy - uy * half;
      const x2 = ox + ux * half;
      const y2 = oy + uy * half;
      strands.push(`M${x1.toFixed(1)} ${y1.toFixed(1)}Q${(ox - uy * bow).toFixed(1)} ${(oy + ux * bow).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`);
    }
  }
  return (
    <g className={`kn-ball kn-ball-${wool}`}>
      <circle cx={cx} cy={cy} r={r} />
      <path d={strands.join("")} />
      <circle className="kn-ball-rim" cx={cx} cy={cy} r={r - 0.8} />
    </g>
  );
}

/** A short row of knit stitches — the only divider on the page. */
export function StitchRow({ count = 9, className = "" }: { count?: number; className?: string }) {
  const d: string[] = [];
  for (let i = 0; i < count; i++) {
    const x = i * SW;
    d.push(`M${x + 2.4} 1.6L${x + 5} 8.4L${x + 7.6} 1.6`);
  }
  return (
    <svg className={`kn-stitchrow ${className}`} viewBox={`0 -1 ${count * SW} 11`} width={count * 1.05 * 10} height={11} aria-hidden="true" focusable="false">
      <path d={d.join("")} />
    </svg>
  );
}
