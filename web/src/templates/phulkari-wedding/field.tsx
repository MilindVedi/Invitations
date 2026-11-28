"use client";

import { useId, type CSSProperties } from "react";
import { hashString, seeded } from "../kit/random";
import type { DiamondRings, Thread } from "./config";
import { threadVar } from "./ornaments";

/**
 * The bagh — a vari da bagh lattice of diamonds within diamonds, darned on a
 * counted grid. Each stitch is a rounded float; each row is stitched from the
 * needle's side (even rows left→right, odd rows right→left). phulkari.css turns
 * the row (--r) and the place along the row (--c) into an animation delay, so
 * the field stitches itself on first paint with no script.
 *
 * A client component on purpose: the props are tiny, so the RSC payload stays
 * small while the server HTML still carries every stitch.
 */

/** Grid size. Phones see the middle 45 columns and the top 33 rows; desktop sees a tall slice. */
export const COLS = 81;
export const ROWS = 80;
const CELL = 10;
/** Needle progress is counted in steps of three cells along a row. */
const PITCH = 3;
const STITCH_H = 7.2;
const GAP = 1.6;
const CENTRE = 40;
const PERIOD = 16;
const HALF = PERIOD / 2;
/** Columns and rows a phone shows — everything else is display:none there. */
const PHONE_COLS: [number, number] = [18, 62];
const PHONE_ROWS = 33;

type Ring = keyof DiamondRings | null;

function ringOf(d: number): Ring {
  if (d <= 1) return "core";
  if (d === 2) return null;
  if (d <= 4) return "inner";
  if (d <= 7) return "outer";
  return null;
}

const mod = (n: number, m: number) => ((n % m) + m) % m;

/** Nearest lattice centre (Manhattan) and the distance to it. */
function locate(x: number, y: number) {
  const u = x - CENTRE + y;
  const v = x - CENTRE - y;
  let du = mod(u, PERIOD);
  let dv = mod(v, PERIOD);
  if (du > HALF) du -= PERIOD;
  if (dv > HALF) dv -= PERIOD;
  const cu = u - du;
  const cv = v - dv;
  const cx = (cu + cv) / 2 + CENTRE;
  const cy = (cu - cv) / 2;
  const type: "a" | "b" = mod((cx - CENTRE) / HALF, 2) === 0 ? "a" : "b";
  return { d: Math.max(Math.abs(du), Math.abs(dv)), cx, cy, type };
}

interface Stitch {
  x: number;
  w: number;
  thread: Thread;
  c: number;
  phone: boolean;
}

function buildRows(motif: { a: DiamondRings; b: DiamondRings }, nazar: Thread, nazarAt: [number, number]): Stitch[][] {
  const rows: Stitch[][] = [];
  for (let y = 0; y < ROWS; y++) {
    const cells: (Thread | null)[] = [];
    for (let x = 0; x < COLS; x++) {
      const { d, cx, cy, type } = locate(x, y);
      const ring = ringOf(d);
      if (!ring) {
        cells.push(null);
        continue;
      }
      cells.push(ring === "core" && cx === nazarAt[0] && cy === nazarAt[1] ? nazar : motif[type][ring]);
    }

    const stitches: Stitch[] = [];
    const rtl = y % 2 === 1;
    let x = 0;
    while (x < COLS) {
      const thread = cells[x];
      if (!thread) {
        x++;
        continue;
      }
      let end = x;
      while (end < COLS && cells[end] === thread) end++;
      // Cut at the phone's crop lines (so hidden floats can be dropped there),
      // then divide each piece into equal floats of about 3½ cells — symmetric
      // within the diamond, so the lattice reads as order, not noise.
      const cuts = [x, ...[PHONE_COLS[0], PHONE_COLS[1] + 1].filter((c) => c > x && c < end), end];
      for (let k = 0; k < cuts.length - 1; k++) {
        const a = cuts[k];
        const b = cuts[k + 1];
        const count = Math.max(1, Math.round((b - a) / 3.5));
        const w = (b - a) / count;
        for (let j = 0; j < count; j++) {
          const s = a + j * w;
          const fromSide = rtl ? COLS - (s + w) : s;
          stitches.push({
            x: s,
            w,
            thread,
            c: Math.floor(fromSide / PITCH),
            phone: y < PHONE_ROWS && a >= PHONE_COLS[0] && b <= PHONE_COLS[1] + 1,
          });
        }
      }
      x = end;
    }
    rows.push(stitches);
  }
  return rows;
}

/** Lattice centres that sit well inside the phone's view — where the nazar stitch may fall. */
function nazarSpot(seed: string): [number, number] {
  const spots: [number, number][] = [];
  for (let cy = HALF; cy <= 28; cy += HALF) {
    for (let cx = CENTRE - 16; cx <= CENTRE + 16; cx += HALF) {
      if (mod((cx - CENTRE) / HALF + cy / HALF, 2) === 0) spots.push([cx, cy]);
    }
  }
  const pick = Math.floor(seeded(hashString(seed))() * spots.length);
  return spots[pick] ?? spots[0];
}

const THREADS: Thread[] = ["gold", "saffron", "magenta", "green", "white"];

export function BaghField({
  motif,
  nazar,
  seed,
  label,
}: {
  motif: { a: DiamondRings; b: DiamondRings };
  nazar: Thread;
  seed: string;
  label?: string;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const rows = buildRows(motif, nazar, nazarSpot(seed));
  const y0 = (CELL - STITCH_H) / 2;

  return (
    <svg
      className="pk-bagh"
      viewBox={`0 0 ${COLS * CELL} ${ROWS * CELL}`}
      preserveAspectRatio="xMidYMin meet"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <defs>
        {THREADS.map((t) => (
          // Silk floss: a bright line along the top third of each float, shadow underneath.
          <linearGradient key={t} id={`${id}-${t}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: `color-mix(in oklab, ${threadVar(t)} 82%, black)` }} />
            <stop offset="0.32" style={{ stopColor: `color-mix(in oklab, ${threadVar(t)} 62%, white)` }} />
            <stop offset="0.6" style={{ stopColor: threadVar(t) }} />
            <stop offset="1" style={{ stopColor: `color-mix(in oklab, ${threadVar(t)} 68%, black)` }} />
          </linearGradient>
        ))}
      </defs>
      {rows.map((stitches, r) => (
        <g key={r} className={r % 2 ? "pk-row pk-rtl" : "pk-row"} style={{ "--r": r } as CSSProperties}>
          {stitches.map((s, i) => (
            <rect
              key={i}
              className={s.phone ? "pk-st" : "pk-st pk-wide"}
              x={Number((s.x * CELL + GAP / 2).toFixed(2))}
              y={r * CELL + y0}
              width={Number((s.w * CELL - GAP).toFixed(2))}
              height={STITCH_H}
              rx={STITCH_H / 2}
              fill={`url(#${id}-${s.thread})`}
              style={{ "--c": s.c } as CSSProperties}
            />
          ))}
        </g>
      ))}
    </svg>
  );
}
