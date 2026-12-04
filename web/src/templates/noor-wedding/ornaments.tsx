import type { CSSProperties } from "react";

/**
 * Noor's geometry. One construction drives everything: the star-and-cross
 * tiling (khatam) on a square grid. Every cell holds an eight-point star whose
 * axial points touch its neighbours'; where four cells meet, the diagonal
 * points frame a small square, and the space left between forms the crosses.
 * Lines only — no figures, no lettering.
 */

/** One grid cell in SVG units. */
export const CELL = 100;
const R = CELL / 2;
/** Inner vertex radius of an {8/2} star (two squares of circumradius R). */
const r = (R * Math.cos(Math.PI / 4)) / Math.cos(Math.PI / 8);

const f = (n: number) => Number(n.toFixed(1));

/** The sixteen-vertex outline of an eight-point star centred on (cx, cy). */
export function starPath(cx: number, cy: number, outer = R, inner = r): string {
  const pts: string[] = [];
  for (let k = 0; k < 16; k++) {
    const a = (k * Math.PI) / 8 - Math.PI / 2;
    const rad = k % 2 === 0 ? outer : inner;
    pts.push(`${f(cx + rad * Math.cos(a))} ${f(cy + rad * Math.sin(a))}`);
  }
  return `M${pts.join("L")}Z`;
}

/** The small square framed by four stars' diagonal points at a cell corner. */
function cornerPath(cx: number, cy: number): string {
  const h = R - R * Math.cos(Math.PI / 4);
  return `M${f(cx - h)} ${f(cy - h)}H${f(cx + h)}V${f(cy + h)}H${f(cx - h)}Z`;
}

export interface Tile {
  key: string;
  d: string;
  /** Distance from the centre star, in cells — the drawing order. */
  ring: number;
  kind: "star" | "corner";
}

/** Columns and rows either side of the centre cell. */
export const FIELD = { halfCols: 10, halfRows: 10 } as const;

function buildField(): Tile[] {
  const tiles: Tile[] = [];
  const { halfCols: hc, halfRows: hr } = FIELD;
  for (let j = -hr; j <= hr; j++) {
    for (let i = -hc; i <= hc; i++) {
      tiles.push({ key: `s${i},${j}`, d: starPath(i * CELL, j * CELL), ring: Math.hypot(i, j), kind: "star" });
    }
  }
  for (let j = -hr - 1; j <= hr; j++) {
    for (let i = -hc - 1; i <= hc; i++) {
      tiles.push({ key: `c${i},${j}`, d: cornerPath((i + 0.5) * CELL, (j + 0.5) * CELL), ring: Math.hypot(i + 0.5, j + 0.5), kind: "corner" });
    }
  }
  return tiles.sort((a, b) => a.ring - b.ring);
}

/** Built once per server process: the field never depends on content. */
const TILES = buildField();

/**
 * The tiling, centred on the SVG origin. noor.css draws each line with a
 * dash animation delayed by its ring, so it spreads from the centre star.
 */
export function GirihField({ className }: { className?: string }) {
  const w = (FIELD.halfCols * 2 + 2) * CELL;
  const h = (FIELD.halfRows * 2 + 2) * CELL;
  return (
    <svg className={className} viewBox={`${-w / 2} ${-h / 2} ${w} ${h}`} aria-hidden="true" focusable="false">
      {TILES.map((t) => (
        <path
          key={t.key}
          d={t.d}
          pathLength={1}
          className={t.kind === "star" ? "nr-tile nr-tile-star" : "nr-tile nr-tile-corner"}
          style={{ "--ring": t.ring.toFixed(2) } as CSSProperties}
        />
      ))}
    </svg>
  );
}

/** One row of the tiling, the field's own stars and squares — a band that closes the page. */
const STRIP = (() => {
  const parts: string[] = [];
  for (let i = -14; i <= 14; i++) {
    parts.push(starPath(i * CELL, 0));
    parts.push(cornerPath((i + 0.5) * CELL, -CELL / 2), cornerPath((i + 0.5) * CELL, CELL / 2));
  }
  return parts.join("");
})();

export function GirihStrip({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={`${-14 * CELL} ${-CELL / 2 - 2} ${28 * CELL} ${CELL + 4}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <path d={STRIP} />
    </svg>
  );
}

/** A single eight-point star: the gate, section marks, list bullets. */
export function Star8({ size = 24, className, style, inner = false }: { size?: number; className?: string; style?: CSSProperties; inner?: boolean }) {
  return (
    <svg
      className={className}
      style={style}
      width={size}
      height={size}
      viewBox={`${-R - 4} ${-R - 4} ${CELL + 8} ${CELL + 8}`}
      aria-hidden="true"
      focusable="false"
    >
      <path d={starPath(0, 0)} className="nr-star-body" />
      {inner ? <path d={starPath(0, 0, R * 0.56, r * 0.56)} className="nr-star-inner" /> : null}
    </svg>
  );
}

/** Circle–circle intersection, for the crescent. */
function meet(c1: [number, number], r1: number, c2: [number, number], r2: number): [[number, number], [number, number]] {
  const dx = c2[0] - c1[0];
  const dy = c2[1] - c1[1];
  const d = Math.hypot(dx, dy);
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
  const px = c1[0] + (a * dx) / d;
  const py = c1[1] + (a * dy) / d;
  return [
    [px + (h * dy) / d, py - (h * dx) / d],
    [px - (h * dy) / d, py + (h * dx) / d],
  ];
}

/** A slim crescent opening to the upper right: the outer disc minus an offset one. */
const CRESCENT = (() => {
  const outer = 40;
  const inner = 36;
  const offset: [number, number] = [13, -8];
  const [p1, p2] = meet([0, 0], outer, offset, inner);
  return `M${f(p1[0])} ${f(p1[1])}A${outer} ${outer} 0 1 0 ${f(p2[0])} ${f(p2[1])}A${inner} ${inner} 0 1 1 ${f(p1[0])} ${f(p1[1])}Z`;
})();

export function Crescent({ className, size = 64, style }: { className?: string; size?: number; style?: CSSProperties }) {
  return (
    <svg className={className} style={style} width={size} height={size} viewBox="-48 -48 96 96" aria-hidden="true" focusable="false">
      <path d={CRESCENT} className="nr-crescent-body" />
    </svg>
  );
}

/** Heading rule: two hairlines meeting a small star — a single tile lifted from the field. */
export function StarRule({ className }: { className?: string }) {
  return (
    <span className={`nr-rule ${className ?? ""}`} aria-hidden="true">
      <span className="nr-rule-line" />
      <Star8 size={18} inner />
      <span className="nr-rule-line" />
    </span>
  );
}
