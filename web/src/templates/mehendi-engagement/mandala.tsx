import { memo, type CSSProperties } from "react";
import { circlePath, curlPath, loc, pol, pt } from "./geometry";
import { PETALS, type HiddenInitial } from "./model";

/**
 * The palm mandala, built from rules rather than drawn by hand:
 *
 *   centre (photo or lotus) · inner ring · dot ring · 12 petals (curls, and
 *   the hidden initials) · jaali mesh · 24 scallops with flames and dots ·
 *   an outer ring of dots.
 *
 * Three strokes carry data-lead (0, 1, 2) — the ones the henna cone pipes.
 * Everything else blooms in by stage (mh-b1 / mh-b2 / mh-b4, see mehendi.css).
 * Coordinates: viewBox -214 -214 428 428, centre (0, 0).
 */

export const VIEWBOX = "-214 -214 428 428";

const R = {
  inner: 80,
  dots: 88,
  petalBase: 92,
  petalTip: 142,
  letter: 104,
  jaaliIn: 147,
  jaaliOut: 165,
  scallop: 166,
  scallopPeak: 184,
  outerDots: 204,
};

const i = (n: number) => ({ "--i": n }) as CSSProperties;

function petalRingPath(): string {
  let d = "";
  for (let k = 0; k < PETALS; k++) {
    const a = (k * 360) / PETALS;
    if (k === 0) d += `M${pt(loc(a, -23.8, 88.9))}`;
    d += `C${pt(loc(a, -27, 104))} ${pt(loc(a, -9, 128))} ${pt(pol(R.petalTip, a))}`;
    d += `C${pt(loc(a, 9, 128))} ${pt(loc(a, 27, 104))} ${pt(loc(a, 23.8, 88.9))}`;
  }
  return d;
}

function scallopRingPath(): string {
  let d = `M${pt(pol(R.scallop, 0))}`;
  for (let k = 0; k < 24; k++) {
    const a0 = k * 15;
    const a1 = a0 + 15;
    d += `C${pt(pol(R.scallopPeak, a0 + 2.2))} ${pt(pol(R.scallopPeak, a1 - 2.2))} ${pt(pol(R.scallop, a1))}`;
  }
  return d;
}

const LEADS = [circlePath(R.inner), petalRingPath(), scallopRingPath()];
const ANNULUS = `${circlePath(R.jaaliOut)}${circlePath(R.jaaliIn)}`;

function Lotus() {
  const outer = Array.from({ length: 8 }, (_, k) => k * 45);
  const inner = outer.map((a) => a + 22.5);
  const petal = (a: number, s: number) =>
    `M${pt(loc(a, -5 * s, 16 * s))}C${pt(loc(a, -20 * s, 30 * s))} ${pt(loc(a, -17 * s, 58 * s))} ${pt(loc(a, 0, 72 * s))}C${pt(loc(a, 17 * s, 58 * s))} ${pt(loc(a, 20 * s, 30 * s))} ${pt(loc(a, 5 * s, 16 * s))}Z`;
  return (
    <g>
      {outer.map((a, k) => (
        <g key={`o${a}`} className="mh-pop" style={i(k)}>
          <path d={petal(a, 1)} className="mh-fill-paper" />
          <path d={`M${pt(pol(26, a))}L${pt(pol(60, a))}`} />
          <circle cx={pol(66, a)[0]} cy={pol(66, a)[1]} r="1.3" className="mh-dot" />
        </g>
      ))}
      {inner.map((a, k) => (
        <g key={`n${a}`} className="mh-pop" style={i(k + 8)}>
          <path d={petal(a, 0.72)} className="mh-fill-paper" />
          <path d={curlPath(pol(34, a), 0, 1.1, 1, 4.5, 1)} />
        </g>
      ))}
      <g className="mh-pop" style={i(17)}>
        <circle r="12" className="mh-fill-paper" />
        <circle r="3.6" className="mh-dot" />
        {outer.map((a) => (
          <circle key={`c${a}`} cx={pol(8, a)[0]} cy={pol(8, a)[1]} r="0.9" className="mh-dot" />
        ))}
      </g>
    </g>
  );
}

export interface MandalaProps {
  /** A photo sits in the centre (drawn by the template); otherwise the lotus does. */
  hasPhoto: boolean;
  hidden: HiddenInitial[];
  /** Unique per instance — pattern, clip and filter ids. */
  idPrefix: string;
}

function MandalaArt({ hasPhoto, hidden, idPrefix }: MandalaProps) {
  const petals = Array.from({ length: PETALS }, (_, k) => k);
  const hiddenAt = new Set(hidden.map((h) => h.petal));
  const scallops = Array.from({ length: 24 }, (_, k) => k * 15);
  const pattern = `${idPrefix}-jaali`;
  const clip = `${idPrefix}-ring`;
  const glow = `${idPrefix}-glow`;

  return (
    <>
      <defs>
        <pattern id={pattern} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 4H8M4 0V8" className="mh-mesh" />
        </pattern>
        <clipPath id={clip}>
          <path d={ANNULUS} clipRule="evenodd" />
        </clipPath>
        <filter id={glow} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>

      <g className="mh-art">
        {/* Stage 1 — the inner ring, its dots, and the lotus when there is no photo. */}
        <path className="mh-lead" data-lead="0" pathLength={1} d={LEADS[0]} />
        <g className="mh-b1">
          {Array.from({ length: 36 }, (_, k) => {
            const p = pol(R.dots, k * 10);
            return <circle key={k} cx={p[0]} cy={p[1]} r="1.8" className="mh-dot mh-pop" style={i(k)} />;
          })}
          {hasPhoto ? null : <Lotus />}
        </g>

        {/* Stage 2 — the petal ring and what is tucked inside each petal. */}
        <path className="mh-lead" data-lead="1" pathLength={1} d={LEADS[1]} />
        <g className="mh-b2">
          {petals.map((k) => {
            const a = (k * 360) / PETALS;
            const c = pol(R.letter, a);
            return (
              <g key={k} className="mh-pop" style={i(k)}>
                <path d={`M${pt(loc(a, -10, 120))}C${pt(loc(a, -8, 128))} ${pt(loc(a, -3, 133))} ${pt(pol(135.5, a))}C${pt(loc(a, 3, 133))} ${pt(loc(a, 8, 128))} ${pt(loc(a, 10, 120))}`} />
                <circle cx={pol(127, a)[0]} cy={pol(127, a)[1]} r="1.4" className="mh-dot" />
                <circle cx={loc(a, -13, 96)[0]} cy={loc(a, -13, 96)[1]} r="1.2" className="mh-dot" />
                <circle cx={loc(a, 13, 96)[0]} cy={loc(a, 13, 96)[1]} r="1.2" className="mh-dot" />
                {hiddenAt.has(k) ? null : <path d={curlPath(c, (a * Math.PI) / 180, 1.35, 1.4, 8.2, k % 2 ? 1 : -1)} className="mh-curl" />}
              </g>
            );
          })}
        </g>

        {/* Stage 4 — mesh, scallops, flames and the outer dots. */}
        <path className="mh-lead" data-lead="2" pathLength={1} d={LEADS[2]} />
        <g className="mh-b4">
          <g className="mh-turn">
            <rect x={-R.jaaliOut} y={-R.jaaliOut} width={R.jaaliOut * 2} height={R.jaaliOut * 2} fill={`url(#${pattern})`} clipPath={`url(#${clip})`} stroke="none" />
            <path d={circlePath(R.jaaliIn)} />
          </g>
          {scallops.map((a0, k) => {
            const tip = pol(189.5, a0 + 7.5);
            const inner = pol(173, a0 + 7.5);
            return (
              <g key={a0} className="mh-pop" style={i(k)}>
                <circle cx={tip[0]} cy={tip[1]} r="2.3" className="mh-dot" />
                <circle cx={inner[0]} cy={inner[1]} r="1.3" className="mh-dot" />
                <path d={`M${pt(pol(168, a0))}C${pt(loc(a0, -4.5, 177))} ${pt(loc(a0, -3.2, 189))} ${pt(pol(197, a0))}C${pt(loc(a0, 3.2, 189))} ${pt(loc(a0, 4.5, 177))} ${pt(pol(168, a0))}Z`} />
              </g>
            );
          })}
          <g className="mh-turn">
            {Array.from({ length: 96 }, (_, k) => {
              const p = pol(R.outerDots, k * 3.75);
              return <circle key={k} cx={p[0]} cy={p[1]} r="1.15" className="mh-dot" />;
            })}
          </g>
        </g>
      </g>

      {/* The hidden initials: set like the curls they replace, upright, in the stain colour. */}
      <g className="mh-b2 mh-initials">
        {hidden.map((h) => {
          const [x, y] = pol(R.letter, (h.petal * 360) / PETALS);
          return (
            <g key={`${h.petal}-${h.letter}`} className="mh-initial">
              <circle className="mh-ripple" cx={x} cy={y} r="20" />
              <text className="mh-letter mh-letter-glow" x={x} y={y} dy="0.34em" filter={`url(#${glow})`}>
                {h.letter}
              </text>
              <text className="mh-letter mh-letter-base" x={x} y={y} dy="0.34em">
                {h.letter}
              </text>
              <text className="mh-letter mh-letter-lit" x={x} y={y} dy="0.34em">
                {h.letter}
              </text>
            </g>
          );
        })}
      </g>
    </>
  );
}

/** Memoised: the hero re-renders on every stage change; the art does not need to. */
export const Mandala = memo(MandalaArt);

/** The henna cone — tip at (0, 0), body leaning up and to the right. */
export function Cone() {
  return (
    <g className="mh-cone-shape">
      <ellipse cx="14" cy="6" rx="12" ry="3.2" className="mh-cone-shadow" />
      <g transform="rotate(28)">
        <path d="M0 0L-9.5 -66Q0 -71.5 9.5 -66Z" className="mh-cone-body" />
        <path d="M0 0L-3.8 -26Q0 -27.5 3.8 -26Z" className="mh-cone-paste" />
        <path d="M-9.5 -66L1.8 -3" className="mh-cone-seam" />
        <path d="M-9.5 -66Q-7 -76 -2.5 -80.5L5.5 -78.5Q8 -71 9.5 -66" className="mh-cone-tail" />
      </g>
    </g>
  );
}
