import type { CSSProperties } from "react";
import { seeded } from "../kit/random";

/**
 * The small bandhani that punctuates the page below the hero: the same tied
 * dots, never anything else. Static SVG, seeded so server and browser agree.
 */

const round = (n: number) => Math.round(n * 100) / 100;

/**
 * A tikki: nine dots tied in a diamond, the heart left in the first dye's
 * colour. Marks each heading, the way a single motif marks a dupatta's corner.
 */
export function Tikki({ seed = 1, size = 30, className = "" }: { seed?: number; size?: number; className?: string }) {
  const rand = seeded(seed * 7919);
  const j = () => (rand() - 0.5) * 1.2;
  const dots: { x: number; y: number; r: number; heart?: boolean }[] = [];
  for (let gx = -1; gx <= 1; gx++) {
    for (let gy = -1; gy <= 1; gy++) {
      const x = (gx - gy) * 7;
      const y = (gx + gy) * 7;
      dots.push({ x: round(x + j()), y: round(y + j()), r: round((gx === 0 && gy === 0 ? 3.6 : 2.6) * (0.88 + rand() * 0.24)), heart: gx === 0 && gy === 0 });
    }
  }
  return (
    <svg viewBox="-20 -20 40 40" width={size} height={size} className={`bd-tikki ${className}`} aria-hidden="true" focusable="false">
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={d.r} style={{ fill: d.heart ? "var(--bd-first)" : "var(--bd-paper)" }} />
      ))}
    </svg>
  );
}

/**
 * A ring of tied dots — around an event's date, and the closing medallion.
 * `bindis` puts a larger first-dye dot every few.
 */
export function DotRing({
  seed = 1,
  count = 18,
  bindis = 0,
  className = "",
  style,
}: {
  seed?: number;
  count?: number;
  bindis?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const rand = seeded(seed * 104729);
  const dots = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2 - Math.PI / 2;
    const big = bindis > 0 && i % bindis === 0;
    const radius = 44 + (rand() - 0.5) * 1.2;
    return {
      x: round(Math.cos(a) * radius),
      y: round(Math.sin(a) * radius),
      r: round((big ? 3.6 : 2) * (0.88 + rand() * 0.24)),
      big,
    };
  });
  return (
    <svg viewBox="-50 -50 100 100" className={`bd-ring ${className}`} style={style} aria-hidden="true" focusable="false">
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={d.r} style={{ fill: d.big ? "var(--bd-first)" : "var(--bd-paper)" }} />
      ))}
    </svg>
  );
}

/** A dotted rule: one row of tied dots, for the countdown band's edges. */
export function DotRow({ className = "" }: { className?: string }) {
  return <span className={`bd-dotrow ${className}`} aria-hidden="true" />;
}

/**
 * The tied-off edge round a word pill: a run of round dots just outside it.
 * A CSS `dotted` border draws squares in Chrome, so this is an SVG outline
 * with zero-length dashes and round caps; `rx` larger than half the height
 * clamps to a full pill.
 */
export function TagEdge({ radius }: { radius: number }) {
  return (
    <svg className="bd-tag-edge" aria-hidden="true" focusable="false">
      <rect width="100%" height="100%" rx={radius} ry={radius} />
    </svg>
  );
}
