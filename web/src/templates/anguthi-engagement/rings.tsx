"use client";

import { useId, type CSSProperties } from "react";

/**
 * The two rings, drawn once and used twice: large in the hero (where they
 * glide in and interlock, anguthi.css drives the motion from data-ag-stage)
 * and small as the emblem between sections.
 *
 * Geometry (viewBox 400 × 240): ring A (the solitaire) is centred at
 * (137.5, 130), ring B (the plain band) at (262.5, 130), both of radius 78 —
 * 1.6 radii apart, so the bands cross twice but each hole stays mostly clear
 * for its engraving. The interlock is the classic over–under: B is drawn
 * first, A over it, then B again through a static clip around the top
 * crossing. The rings glide symmetrically about x = 200, so the crossings
 * stay on that line the whole way in and the clip is right at every frame.
 */

const CY = 130;
const AX = 137.5;
const BX = 262.5;
const R = 78;
const BAND_A = 9;
const BAND_B = 11;
/** Where the solitaire sits on ring A, as a turn from twelve o’clock. */
const STONE_TURN = -20;
/** The arcs the engravings follow (degrees, 0 = three o’clock, clockwise). */
const ARC_A: [number, number] = [-175, -45];
const ARC_B: [number, number] = [-135, -5];

const uidOf = (raw: string) => `ag${raw.replace(/[^a-zA-Z0-9]/g, "")}`;

function Defs({ uid }: { uid: string }) {
  return (
    <defs>
      <linearGradient id={`${uid}-metal`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" style={{ stopColor: "var(--ag-metal-lit)" }} />
        <stop offset="0.2" style={{ stopColor: "var(--ag-metal)" }} />
        <stop offset="0.42" style={{ stopColor: "var(--ag-metal-deep)" }} />
        <stop offset="0.6" style={{ stopColor: "var(--ag-shine)" }} />
        <stop offset="0.78" style={{ stopColor: "var(--ag-metal)" }} />
        <stop offset="1" style={{ stopColor: "var(--ag-metal-deep)" }} />
      </linearGradient>
      <linearGradient id={`${uid}-stone`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" style={{ stopColor: "var(--ag-stone)" }} />
        <stop offset="0.55" style={{ stopColor: "var(--ag-stone)" }} />
        <stop offset="1" style={{ stopColor: "var(--ag-stone-shade)" }} />
      </linearGradient>
    </defs>
  );
}

function Band({ cx, band, uid }: { cx: number; band: number; uid: string }) {
  return (
    <g>
      <circle cx={cx} cy={CY} r={R + band / 2} fill="none" style={{ stroke: "var(--ag-metal-deep)" }} strokeWidth={0.8} opacity={0.55} />
      <circle cx={cx} cy={CY} r={R} fill="none" stroke={`url(#${uid}-metal)`} strokeWidth={band} />
      <circle cx={cx} cy={CY} r={R - band / 2 + 1.3} fill="none" style={{ stroke: "var(--ag-shine)" }} strokeWidth={0.8} opacity={0.75} />
      <circle cx={cx} cy={CY} r={R + band / 2 - 1.8} fill="none" style={{ stroke: "var(--ag-shine)" }} strokeWidth={0.5} opacity={0.4} />
    </g>
  );
}

/** A round brilliant in profile, held by four claws, on top of ring A. */
function Solitaire({ uid, glint }: { uid: string; glint: boolean }) {
  const top = CY - R - BAND_A / 2;
  const girdle = top - 14;
  const table = girdle - 6;
  const x = AX;
  const facet = { stroke: "var(--ag-stone-shade)" };
  return (
    <g transform={`rotate(${STONE_TURN} ${AX} ${CY})`}>
      <path
        d={`M${x - 5.5} ${top + 0.5} L${x - 9} ${girdle - 1.5} M${x + 5.5} ${top + 0.5} L${x + 9} ${girdle - 1.5}`}
        stroke={`url(#${uid}-metal)`}
        strokeWidth={2}
        strokeLinecap="round"
        fill="none"
      />
      <path d={`M${x - 11} ${girdle} L${x + 11} ${girdle} L${x} ${top + 1} Z`} fill={`url(#${uid}-stone)`} style={facet} strokeWidth={0.6} strokeLinejoin="round" />
      <path
        d={`M${x - 11} ${girdle} L${x - 6.5} ${table} L${x + 6.5} ${table} L${x + 11} ${girdle} Z`}
        fill={`url(#${uid}-stone)`}
        style={facet}
        strokeWidth={0.6}
        strokeLinejoin="round"
      />
      <path
        d={`M${x - 6.5} ${table} L${x - 3} ${girdle} L${x} ${top + 1} M${x + 6.5} ${table} L${x + 3} ${girdle} L${x} ${top + 1} M${x - 3} ${girdle} L${x} ${table} L${x + 3} ${girdle}`}
        fill="none"
        style={facet}
        strokeWidth={0.45}
        opacity={0.9}
      />
      <path d={`M${x - 9.5} ${girdle - 1} L${x - 5.6} ${table + 1}`} style={{ stroke: "var(--ag-shine)" }} strokeWidth={0.9} strokeLinecap="round" />
      {glint ? (
        <g transform={`translate(${x - 4.5} ${table + 1})`}>
          <path
            className="ag-glint"
            d="M0 -11 L1.3 -1.3 L11 0 L1.3 1.3 L0 11 L-1.3 1.3 L-11 0 L-1.3 -1.3 Z"
            style={{ fill: "var(--ag-shine)" }}
          />
        </g>
      ) : null}
    </g>
  );
}

function arcPath(cx: number, r: number, [a1, a2]: [number, number]) {
  const rad = (d: number) => (d * Math.PI) / 180;
  const p = (d: number) => `${(cx + r * Math.cos(rad(d))).toFixed(2)} ${(CY + r * Math.sin(rad(d))).toFixed(2)}`;
  return `M${p(a1)} A${r} ${r} 0 0 1 ${p(a2)}`;
}

/**
 * Size an engraving to its arc: as large as 17 units, smaller for long names
 * (Italiana with the engraving's tracking averages ~0.68em a letter).
 */
function engravingGeometry(text: string, band: number, arc: [number, number]) {
  const n = Math.max(1, Array.from(text).length);
  const span = ((arc[1] - arc[0]) * Math.PI) / 180;
  const inner = R - band / 2;
  let size = 17;
  for (let k = 0; k < 2; k++) {
    const r = inner - 3.5 - 0.7 * size;
    size = Math.min(17, (r * span * 0.94) / (n * 0.68));
  }
  return { size: Number(size.toFixed(2)), r: Number((inner - 3.5 - 0.7 * size).toFixed(2)) };
}

function Engraving({ id, text, cx, band, arc, start, step }: { id: string; text: string; cx: number; band: number; arc: [number, number]; start: number; step: number }) {
  const { size, r } = engravingGeometry(text, band, arc);
  return (
    <>
      <path id={id} d={arcPath(cx, r, arc)} fill="none" />
      <text className="ag-engrave" fontSize={size}>
        <textPath href={`#${id}`} startOffset="50%" textAnchor="middle">
          {Array.from(text).map((ch, i) => (
            <tspan key={i} className="ag-letter" style={{ "--d": `${start + i * step}ms` } as CSSProperties}>
              {ch}
            </tspan>
          ))}
        </textPath>
      </text>
    </>
  );
}

export function HeroRings({ engraving, start, startB, step }: { engraving: [string, string | undefined]; start: number; startB: number; step: number }) {
  const uid = uidOf(useId());
  return (
    <svg className="ag-rings" viewBox="0 0 400 240" aria-hidden="true" focusable="false">
      <Defs uid={uid} />
      <filter id={`${uid}-soft`} x="-20%" y="-200%" width="140%" height="500%">
        <feGaussianBlur stdDeviation="4" />
      </filter>
      <clipPath id={`${uid}-front`}>
        <rect x={172} y={0} width={56} height={127} />
      </clipPath>

      <g className="ag-ring ag-ring-b">
        <ellipse cx={BX} cy={CY + R + 14} rx={62} ry={4} style={{ fill: "var(--ag-shadow)" }} filter={`url(#${uid}-soft)`} />
        <Band cx={BX} band={BAND_B} uid={uid} />
      </g>
      <g className="ag-ring ag-ring-a">
        <ellipse cx={AX} cy={CY + R + 14} rx={62} ry={4} style={{ fill: "var(--ag-shadow)" }} filter={`url(#${uid}-soft)`} />
        <Band cx={AX} band={BAND_A} uid={uid} />
        <Solitaire uid={uid} glint />
      </g>
      <g clipPath={`url(#${uid}-front)`}>
        <g className="ag-ring ag-ring-b">
          <Band cx={BX} band={BAND_B} uid={uid} />
        </g>
      </g>

      {engraving[0] ? <Engraving id={`${uid}-arc-a`} text={engraving[0]} cx={AX} band={BAND_A} arc={ARC_A} start={start} step={step} /> : null}
      {engraving[1] ? <Engraving id={`${uid}-arc-b`} text={engraving[1]} cx={BX} band={BAND_B} arc={ARC_B} start={startB} step={step} /> : null}
    </svg>
  );
}

/** The interlocked rings, small and still — the divider between sections. */
export function Emblem({ className = "" }: { className?: string }) {
  const uid = uidOf(useId());
  return (
    <svg className={`ag-emblem ${className}`} viewBox="50 24 300 196" aria-hidden="true" focusable="false">
      <Defs uid={uid} />
      <clipPath id={`${uid}-front`}>
        <rect x={172} y={0} width={56} height={127} />
      </clipPath>
      <Band cx={BX} band={BAND_B + 2} uid={uid} />
      <Band cx={AX} band={BAND_A + 2} uid={uid} />
      <Solitaire uid={uid} glint={false} />
      <g clipPath={`url(#${uid}-front)`}>
        <Band cx={BX} band={BAND_B + 2} uid={uid} />
      </g>
    </svg>
  );
}
