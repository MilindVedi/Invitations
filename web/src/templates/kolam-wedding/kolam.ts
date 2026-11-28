/**
 * Sikku kolam geometry — a real one, computed rather than traced.
 *
 * A sikku (or chikku) kolam is a single line that loops around a grid of
 * dots (pulli) and crosses itself only at the midpoints between dots. It is a
 * "mirror curve": a ray travelling diagonally between dots, reflecting off
 * the edge of the grid and off a few two-sided mirrors placed between dots.
 *
 * Coordinates are doubled so everything is an integer: the dot of cell (i, j)
 * sits at (2i+1, 2j+1); the midpoints the line passes through have exactly one
 * odd coordinate. Pure functions, no DOM — the same path renders on the server
 * and in the browser.
 */

type V = [number, number];
type Mirror = "edge" | "perp";

export interface KolamShape {
  /** One string per row of dots; "#" is a dot. */
  rows: string[];
  /** Mirrors at midpoints "X,Y": "edge" lies along the cell edge, "perp" across it. */
  mirrors?: Record<string, Mirror>;
}

export interface KolamDrawing {
  /** Closed SVG path of the single line. */
  d: string;
  dots: V[];
  /** Number of separate lines (1 for a true sikku kolam). */
  loops: number;
  cols: number;
  rows: number;
}

interface Node {
  q: V;
  kind: "cross" | "boundary" | "mirror";
  din: V;
  dout: V;
}

function traceLoops(shape: KolamShape): { loops: Node[][]; cols: number; rowsCount: number; has: (i: number, j: number) => boolean } {
  const rowsCount = shape.rows.length;
  const cols = Math.max(...shape.rows.map((r) => r.length));
  const has = (i: number, j: number) => j >= 0 && j < rowsCount && i >= 0 && i < cols && shape.rows[j][i] === "#";
  const mirrors = shape.mirrors ?? {};
  const visited = new Set<string>();
  const key = (p: V, d: V) => `${2 * p[0] + d[0]},${2 * p[1] + d[1]}`;

  const step = (p: V, d: V): Node => {
    const q: V = [p[0] + d[0], p[1] + d[1]];
    const out: V = [d[0], d[1]];
    const vertical = q[0] % 2 === 0;
    const far: V = vertical ? [(q[0] + (d[0] > 0 ? 0 : -2)) / 2, (q[1] - 1) / 2] : [(q[0] - 1) / 2, (q[1] + (d[1] > 0 ? 0 : -2)) / 2];
    const mirror = mirrors[`${q[0]},${q[1]}`];
    let kind: Node["kind"] = "cross";
    if (!has(far[0], far[1]) || mirror === "edge") {
      kind = has(far[0], far[1]) ? "mirror" : "boundary";
      if (vertical) out[0] = -out[0];
      else out[1] = -out[1];
    } else if (mirror === "perp") {
      kind = "mirror";
      if (vertical) out[1] = -out[1];
      else out[0] = -out[0];
    }
    return { q, kind, din: d, dout: out };
  };

  const loops: Node[][] = [];
  for (let j = 0; j < rowsCount; j++) {
    for (let i = 0; i < cols; i++) {
      if (!has(i, j)) continue;
      const cx = 2 * i + 1;
      const cy = 2 * j + 1;
      const starts: [V, V][] = [
        [[cx, cy - 1], [1, 1]],
        [[cx + 1, cy], [-1, 1]],
        [[cx, cy + 1], [-1, -1]],
        [[cx - 1, cy], [1, -1]],
      ];
      for (const [p0, d0] of starts) {
        if (visited.has(key(p0, d0))) continue;
        const loop: Node[] = [];
        let p = p0;
        let d = d0;
        do {
          visited.add(key(p, d));
          const node = step(p, d);
          loop.push(node);
          p = node.q;
          d = node.dout;
        } while (!(p[0] === p0[0] && p[1] === p0[1] && d[0] === d0[0] && d[1] === d0[1]) && loop.length < 20000);
        loops.push(loop);
      }
    }
  }
  return { loops, cols, rowsCount, has };
}

const f = (n: number) => Number(n.toFixed(2));

/**
 * Smooth rendering: at a crossing the line keeps its diagonal (flattened a
 * little toward the edge it crosses, so loops round out around the dots); at
 * a reflection it turns along the mirror — bulging outward at the rim of the
 * grid, pulled back from internal mirrors so the two strands never touch.
 */
function toPath(loop: Node[], { flatten = 0.72, handle = 0.44, bulge = 0.2, gap = 0.3 } = {}): string {
  const nodes = loop.map(({ q, kind, din, dout }) => {
    const vertical = q[0] % 2 === 0;
    let pos: V = [q[0], q[1]];
    let tan: V;
    if (kind === "cross") {
      tan = vertical ? [din[0] * flatten, din[1]] : [din[0], din[1] * flatten];
    } else {
      tan = [din[0] + dout[0], din[1] + dout[1]];
      const n: V = [(din[0] - dout[0]) / 2, (din[1] - dout[1]) / 2];
      const off = kind === "boundary" ? bulge : -gap;
      pos = [pos[0] + n[0] * off, pos[1] + n[1] * off];
    }
    const len = Math.hypot(tan[0], tan[1]);
    return { pos, tan: [tan[0] / len, tan[1] / len] as V };
  });
  let d = `M${f(nodes[0].pos[0])} ${f(nodes[0].pos[1])}`;
  for (let k = 0; k < nodes.length; k++) {
    const a = nodes[k];
    const b = nodes[(k + 1) % nodes.length];
    const c = Math.hypot(b.pos[0] - a.pos[0], b.pos[1] - a.pos[1]) * handle;
    d += `C${f(a.pos[0] + a.tan[0] * c)} ${f(a.pos[1] + a.tan[1] * c)} ${f(b.pos[0] - b.tan[0] * c)} ${f(b.pos[1] - b.tan[1] * c)} ${f(b.pos[0])} ${f(b.pos[1])}`;
  }
  return `${d}Z`;
}

export function drawKolam(shape: KolamShape): KolamDrawing {
  const { loops, cols, rowsCount, has } = traceLoops(shape);
  const dots: V[] = [];
  for (let j = 0; j < rowsCount; j++) for (let i = 0; i < cols; i++) if (has(i, j)) dots.push([2 * i + 1, 2 * j + 1]);
  return { d: loops.map((loop) => toPath(loop)).join(""), dots, loops: loops.length, cols, rows: rowsCount };
}

/**
 * The hero: a temple gateway — a three-tier gopuram over a frame two dots
 * deep. The bare grid makes three loops; four mirrors on the gopuram tiers
 * (left-right symmetric) join them into one line.
 */
const FRAME_COLS = 10;
const FRAME_ROWS = 12;
const frameRows = Array.from({ length: FRAME_ROWS }, (_, j) =>
  Array.from({ length: FRAME_COLS }, (_, i) => (i < 2 || j < 2 || i >= FRAME_COLS - 2 || j >= FRAME_ROWS - 2 ? "#" : ".")).join(""),
);

export const GATEWAY_SHAPE: KolamShape = {
  rows: ["....##....", "...####...", "..######..", ...frameRows],
  mirrors: { "8,3": "perp", "12,3": "perp", "6,5": "perp", "14,5": "perp" },
};

export const GATEWAY = drawKolam(GATEWAY_SHAPE);

/** The gateway's viewBox (doubled units, one unit of margin for the bulges). */
export const GATEWAY_VIEWBOX = { x: -1, y: -1, w: GATEWAY.cols * 2 + 2, h: GATEWAY.rows * 2 + 2 };

/** The opening inside the frame, kept clear of the line's inward bulges. */
export const GATEWAY_WINDOW = { x: 4.75, y: 10.75, w: 10.5, h: 14.5 };

/** A small closing kolam: 3 × 4 dots make one loop with no mirrors (gcd(3, 4) = 1). */
export const SMALL_KOLAM = drawKolam({ rows: ["###", "###", "###", "###"] });
