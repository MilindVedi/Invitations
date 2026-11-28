/**
 * The Jharokha template's artwork — all inline SVG, coloured by the palette's
 * CSS variables, so it is crisp at any size and recolours with the theme.
 * Strokes that "draw" carry pathLength={1} so CSS can animate them (royal.css).
 */

import type { CSSProperties } from "react";

type P = [number, number];

const f = (n: number) => Number(n.toFixed(2));

function bezier(a: P, b: P, c: P, d: P, t: number): P {
  const u = 1 - t;
  return [
    u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
    u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1],
  ];
}

/** Points spaced evenly by length along a cubic — so every cusp of an arch is the same size. */
function evenPoints(curve: [P, P, P, P], count: number): P[] {
  const samples: P[] = [];
  for (let i = 0; i <= 200; i++) samples.push(bezier(...curve, i / 200));
  const lengths = [0];
  for (let i = 1; i < samples.length; i++) {
    lengths.push(lengths[i - 1] + Math.hypot(samples[i][0] - samples[i - 1][0], samples[i][1] - samples[i - 1][1]));
  }
  const total = lengths[lengths.length - 1];
  const out: P[] = [];
  let j = 0;
  for (let k = 0; k <= count; k++) {
    const target = (total * k) / count;
    while (j < lengths.length - 1 && lengths[j + 1] < target) j++;
    out.push(samples[Math.min(j + 1, samples.length - 1)]);
  }
  out[0] = samples[0];
  out[count] = samples[samples.length - 1];
  return out;
}

/**
 * A Mughal pointed arch over a rectangle, in the box (x, y, w, h). With
 * `lobes`, the curve is cusped — a run of small arcs, like the carved
 * multifoil arches of the Diwan-i-Khas — and the base curve is pulled in so
 * the lobes stay inside the box.
 */
export function archPath({ x = 0, y = 0, w, h, lobes = 0, spring = 0.42 }: { x?: number; y?: number; w: number; h: number; lobes?: number; spring?: number }): string {
  const pad = lobes ? (w * 0.62) / (lobes * 2) * 0.32 : 0;
  const bx = x + pad;
  const by = y + pad;
  const bw = w - pad * 2;
  const sp = Math.min((h - pad) * spring, bw * 0.8);
  const left: [P, P, P, P] = [[bx, by + sp], [bx, by + sp * 0.36], [bx + bw * 0.29, by + sp * 0.07], [bx + bw / 2, by]];
  const right: [P, P, P, P] = [[bx + bw / 2, by], [bx + bw * 0.71, by + sp * 0.07], [bx + bw, by + sp * 0.36], [bx + bw, by + sp]];

  if (!lobes) {
    const c = (p: P) => `${f(p[0])} ${f(p[1])}`;
    return `M${f(bx)} ${f(y + h)}L${c(left[0])}C${c(left[1])} ${c(left[2])} ${c(left[3])}C${c(right[1])} ${c(right[2])} ${c(right[3])}L${f(bx + bw)} ${f(y + h)}Z`;
  }

  const points = [...evenPoints(left, lobes), ...evenPoints(right, lobes).slice(1)];
  let d = `M${f(bx)} ${f(y + h)}L${f(points[0][0])} ${f(points[0][1])}`;
  for (let i = 1; i < points.length; i++) {
    const [px, py] = points[i - 1];
    const [qx, qy] = points[i];
    // The lowest stretch on each side is near-vertical: a straight line there
    // keeps the first cusp from poking out past the jamb.
    if (i === 1 || i === points.length - 1) {
      d += `L${f(qx)} ${f(qy)}`;
      continue;
    }
    const r = f(Math.hypot(qx - px, qy - py) * 0.62);
    d += `A${r} ${r} 0 0 1 ${f(qx)} ${f(qy)}`;
  }
  return `${d}L${f(bx + bw)} ${f(y + h)}Z`;
}

/** A CSS mask (data URI) in the shape of an arch, for clipping photographs to a palace window. */
export function archMask(w: number, h: number, lobes: number): string {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}' preserveAspectRatio='none'><path d='${archPath({ w, h, lobes })}' fill='#000'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/** Eight-petal rosette — the knot between the names, the bead on the thread. */
export function Rosette({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg viewBox="-20 -20 40 40" width={size} height={size} className={className} aria-hidden="true">
      <g fill="var(--rv-garnet)" stroke="var(--rv-zari-deep)" strokeWidth="0.8">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <path key={a} d="M0 -3 C3 -7 3 -13 0 -17 C-3 -13 -3 -7 0 -3 Z" transform={`rotate(${a})`} opacity={a % 90 === 0 ? 1 : 0.55} />
        ))}
      </g>
      <circle r="3.2" fill="var(--rv-zari)" stroke="var(--rv-zari-deep)" strokeWidth="0.6" />
    </svg>
  );
}

/** Two hairlines of zari with beads between and a rosette at the centre. */
export function BeadedRule({ className = "", width = 220, tone = "paper" }: { className?: string; width?: number; tone?: "paper" | "velvet" }) {
  const line = tone === "velvet" ? "var(--rv-zari)" : "var(--rv-zari-deep)";
  return (
    <svg viewBox="0 0 240 24" width={width} height={(width / 240) * 24} className={className} aria-hidden="true">
      <g stroke={line} fill="none">
        <path d="M8 12 H98" strokeWidth="0.75" opacity="0.7" />
        <path d="M142 12 H232" strokeWidth="0.75" opacity="0.7" />
        <path d="M30 7.5 H96" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="0 5.5" />
        <path d="M144 7.5 H210" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="0 5.5" />
        <path d="M30 16.5 H96" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="0 5.5" />
        <path d="M144 16.5 H210" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="0 5.5" />
      </g>
      <g transform="translate(120 12)">
        <path d="M0 -10 C5 -5 5 5 0 10 C-5 5 -5 -5 0 -10 Z" fill="var(--rv-garnet)" stroke={line} strokeWidth="0.8" />
        <path d="M-17 0 C-11 -4 -6 -4 -2 0 C-6 4 -11 4 -17 0 Z M17 0 C11 -4 6 -4 2 0 C6 4 11 4 17 0 Z" fill="none" stroke={line} strokeWidth="0.8" />
        <circle r="1.6" fill="var(--rv-zari)" />
      </g>
    </svg>
  );
}

/** The kalash finial that crowns a palace arch: a pot, two mango leaves and a spire. */
export function Finial({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="-20 -42 40 46" className={className} style={style} aria-hidden="true">
      <g fill="var(--rv-khadi)" stroke="var(--rv-zari-deep)" strokeWidth="0.9">
        <path d="M0 -40 L1.4 -30 L-1.4 -30 Z" fill="var(--rv-zari)" />
        <circle cy="-27" r="2.6" fill="var(--rv-zari)" />
        <path d="M-1 -24 C-9 -26 -15 -22 -17 -16 C-11 -17 -5 -19 -1 -24 Z M1 -24 C9 -26 15 -22 17 -16 C11 -17 5 -19 1 -24 Z" fill="var(--rv-garnet)" />
        <path d="M-7 -20 C-12 -14 -12 -6 -6 -2 H6 C12 -6 12 -14 7 -20 Z" />
        <path d="M-8 -2 H8 V2 H-8 Z" fill="var(--rv-zari)" />
      </g>
    </svg>
  );
}

/**
 * A pietra-dura flowering plant (Taj Mahal dado style): a lily-like bloom, two
 * buds and paired leaves on one stem. `inlay` fills petals in garnet for paper;
 * `thread` is gold outline only, for velvet.
 */
export function FloweringPlant({ variant = "inlay", className = "", mirrored = false }: { variant?: "inlay" | "thread"; className?: string; mirrored?: boolean }) {
  const petal = variant === "inlay" ? "var(--rv-garnet)" : "none";
  const petalLit = variant === "inlay" ? "var(--rv-garnet-lit)" : "none";
  const leaf = variant === "inlay" ? "var(--rv-khadi-shade)" : "none";
  const line = variant === "inlay" ? "var(--rv-zari-deep)" : "var(--rv-zari)";
  const leafAt = (x: number, y: number, angle: number, scale: number, flip: boolean, key: string) => (
    <g key={key} transform={`translate(${x} ${y}) ${flip ? "scale(-1 1)" : ""} rotate(${angle}) scale(${scale})`}>
      <path className="rv-fill" d="M0 0 C8 -9 24 -13 38 -6 C26 2 10 5 0 0 Z" fill={leaf} />
      <path className="rv-draw" pathLength={1} d="M0 0 C8 -9 24 -13 38 -6 C26 2 10 5 0 0 Z" fill="none" stroke={line} strokeWidth="0.9" />
      <path className="rv-draw" pathLength={1} d="M3 -1 C14 -4.5 25 -6 35 -6" fill="none" stroke={line} strokeWidth="0.6" />
    </g>
  );
  const bud = (x: number, y: number, angle: number, key: string) => (
    <g key={key} transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path className="rv-fill" d="M0 0 C-6 -6 -6 -16 0 -24 C6 -16 6 -6 0 0 Z" fill={petal} />
      <path className="rv-draw" pathLength={1} d="M0 0 C-6 -6 -6 -16 0 -24 C6 -16 6 -6 0 0 Z" fill="none" stroke={line} strokeWidth="0.9" />
      <path className="rv-draw" pathLength={1} d="M0 1 C-4 -1 -8 -5 -9 -10 C-5 -8 -2 -5 0 1 Z M0 1 C4 -1 8 -5 9 -10 C5 -8 2 -5 0 1 Z" fill="none" stroke={line} strokeWidth="0.8" />
    </g>
  );

  return (
    <svg viewBox="0 0 120 260" className={className} style={mirrored ? { transform: "scaleX(-1)" } : undefined} aria-hidden="true">
      <g fill="none" stroke={line} strokeWidth="1.1" strokeLinecap="round">
        <path className="rv-draw" pathLength={1} d="M60 252 C58.5 214 61.5 176 60 138 C59 112 60.5 96 60 84" />
        <path className="rv-draw" pathLength={1} d="M60 166 C50 158 41 147 35 134" />
        <path className="rv-draw" pathLength={1} d="M60 166 C70 158 79 147 85 134" />
        <path className="rv-draw" pathLength={1} d="M22 254 C42 245 78 245 98 254" />
        <path className="rv-draw" pathLength={1} d="M34 254 C40 250 46 249 52 250 M86 254 C80 250 74 249 68 250" strokeWidth="0.8" />
      </g>
      {leafAt(60, 226, -26, 1, true, "l1")}
      {leafAt(60, 226, -26, 1, false, "r1")}
      {leafAt(60, 196, -38, 0.9, true, "l2")}
      {leafAt(60, 196, -38, 0.9, false, "r2")}
      {leafAt(60, 122, -48, 0.6, true, "l3")}
      {leafAt(60, 122, -48, 0.6, false, "r3")}
      {bud(35, 135, -24, "bl")}
      {bud(85, 135, 24, "br")}
      <g strokeWidth="0.9" stroke={line}>
        <path className="rv-fill" d="M60 82 C46 78 31 66 27 47 C40 51 52 61 60 82 Z M60 82 C74 78 89 66 93 47 C80 51 68 61 60 82 Z" fill={petal} stroke="none" />
        <path className="rv-fill" d="M60 22 C69.5 36 71.5 58 60 82 C48.5 58 50.5 36 60 22 Z" fill={petal} stroke="none" />
        <path className="rv-fill" d="M60 80 C52 70 47.5 56 49.5 41 C56 51 59 63 60 80 Z M60 80 C68 70 72.5 56 70.5 41 C64 51 61 63 60 80 Z" fill={petalLit} stroke="none" />
        <path className="rv-draw" pathLength={1} fill="none" d="M60 82 C46 78 31 66 27 47 C40 51 52 61 60 82 Z" />
        <path className="rv-draw" pathLength={1} fill="none" d="M60 82 C74 78 89 66 93 47 C80 51 68 61 60 82 Z" />
        <path className="rv-draw" pathLength={1} fill="none" d="M60 22 C69.5 36 71.5 58 60 82 C48.5 58 50.5 36 60 22 Z" />
        <path className="rv-draw" pathLength={1} fill="none" d="M60 80 C52 70 47.5 56 49.5 41 C56 51 59 63 60 80 Z M60 80 C68 70 72.5 56 70.5 41 C64 51 61 63 60 80 Z" strokeWidth="0.7" />
        <path className="rv-draw" pathLength={1} fill="none" d="M60 30 V74" strokeWidth="0.6" />
        <path className="rv-fill" d="M60 86 C48 90 37 86 31 78 C43 76 53 80 60 86 Z M60 86 C72 90 83 86 89 78 C77 76 67 80 60 86 Z" fill={leaf} stroke="none" />
        <path className="rv-draw" pathLength={1} fill="none" d="M60 86 C48 90 37 86 31 78 C43 76 53 80 60 86 Z M60 86 C72 90 83 86 89 78 C77 76 67 80 60 86 Z" strokeWidth="0.8" />
      </g>
      <ellipse className="rv-fill" cx="60" cy="85" rx="4.6" ry="3.6" fill="var(--rv-zari)" />
      <g className="rv-fill" fill="var(--rv-zari)">
        <circle cx="52" cy="18" r="1.3" />
        <circle cx="60" cy="13" r="1.5" />
        <circle cx="68" cy="18" r="1.3" />
      </g>
    </svg>
  );
}

/* ---------------------------------------------------------------- wax seal */

/** The poured-wax edge: a circle with a slow, irregular ripple — computed once, identical on server and client. */
const SEAL_EDGE = (() => {
  const n = 72;
  const pts: P[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const r = 54 * (1 + 0.032 * Math.sin(5 * t + 0.6) + 0.022 * Math.sin(9 * t + 2.1) + 0.016 * Math.sin(14 * t + 4.2));
    pts.push([60 + r * Math.cos(t), 60 + r * Math.sin(t)]);
  }
  const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M${f(mid(pts[n - 1], pts[0])[0])} ${f(mid(pts[n - 1], pts[0])[1])}`;
  for (let i = 0; i < n; i++) {
    const m = mid(pts[i], pts[(i + 1) % n]);
    d += `Q${f(pts[i][0])} ${f(pts[i][1])} ${f(m[0])} ${f(m[1])}`;
  }
  return `${d}Z`;
})();

const CRACK = "L104 61 L92 56.5 L81 63 L70 57 L60 62.5 L49 56 L38 62 L27 57.5 L15 61.5 L-4 58";

/**
 * A wax seal with the couple's initials pressed in. `half` clips it along the
 * crack, so the envelope can break it in two.
 */
export function WaxSeal({ initials, idPrefix, half, className = "" }: { initials: [string, string] | null; idPrefix: string; half?: "top" | "bottom"; className?: string }) {
  const grad = `${idPrefix}-wax`;
  const clip = `${idPrefix}-clip-${half ?? "all"}`;
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={grad} cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="var(--rv-wax-lit)" />
          <stop offset="0.55" stopColor="var(--rv-wax)" />
          <stop offset="1" stopColor="var(--rv-wax-deep)" />
        </radialGradient>
        {half && (
          <clipPath id={clip}>
            <path d={half === "top" ? `M-4 -4 H124 V58 ${CRACK} Z` : `M-4 124 H124 V58 ${CRACK} Z`} />
          </clipPath>
        )}
      </defs>
      <g clipPath={half ? `url(#${clip})` : undefined}>
        <path d={SEAL_EDGE} fill={`url(#${grad})`} />
        <path d={SEAL_EDGE} fill="none" stroke="var(--rv-wax-deep)" strokeOpacity="0.5" strokeWidth="1.2" />
        <circle cx="60" cy="60" r="38" fill="none" stroke="var(--rv-wax-deep)" strokeOpacity="0.55" strokeWidth="2.4" />
        <circle cx="60.6" cy="60.8" r="38" fill="none" stroke="var(--rv-wax-lit)" strokeOpacity="0.35" strokeWidth="1" />
        <circle cx="60" cy="60" r="33" fill="none" stroke="var(--rv-wax-deep)" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="0 4.2" strokeLinecap="round" />
        {initials ? (
          <g style={{ fontFamily: "var(--rv-font-display)" }} fontSize="35" textAnchor="middle">
            <text x="41.4" y="73.4" fill="var(--rv-wax-deep)" opacity="0.95">{initials[0]}</text>
            <text x="80.4" y="73.4" fill="var(--rv-wax-deep)" opacity="0.95">{initials[1]}</text>
            <text x="39.4" y="71.4" fill="var(--rv-wax-lit)" opacity="0.95">{initials[0]}</text>
            <text x="78.4" y="71.4" fill="var(--rv-wax-lit)" opacity="0.95">{initials[1]}</text>
            <text x="40.2" y="72.3" fill="var(--rv-wax)">{initials[0]}</text>
            <text x="79.2" y="72.3" fill="var(--rv-wax)">{initials[1]}</text>
          </g>
        ) : null}
        <g transform="translate(60 61)" fill="var(--rv-wax-deep)" opacity="0.7">
          {[0, 90, 180, 270].map((a) => (
            <path key={a} d="M0 -1.5 C2 -4 2 -7 0 -9 C-2 -7 -2 -4 0 -1.5 Z" transform={`rotate(${a})`} />
          ))}
        </g>
        <ellipse cx="43" cy="37" rx="14" ry="7" fill="#fff" opacity="0.12" transform="rotate(-30 43 37)" />
      </g>
    </svg>
  );
}

/* ---------------------------------------------------------------- textures */

/** Banarasi buti — a small four-petal flower scattered on velvet — as a background tile in the palette's gold. */
export function butiTile(zari: string, opacity = 0.13): string {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'><g fill='${zari}' fill-opacity='${opacity}'><g transform='translate(14 14)'><path d='M0-6C2-3 2-1 0 0C-2-1-2-3 0-6Z'/><path d='M0 6C2 3 2 1 0 0C-2 1-2 3 0 6Z'/><path d='M-6 0C-3 2-1 2 0 0C-1-2-3-2-6 0Z'/><path d='M6 0C3 2 1 2 0 0C1-2 3-2 6 0Z'/></g><circle cx='42' cy='42' r='1.4'/><circle cx='42' cy='14' r='0.8'/><circle cx='14' cy='42' r='0.8'/></g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/** Paper grain: fractal noise at very low alpha, so khadi reads as paper rather than a flat fill. */
export const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.35 0 0 0 0 0.25 0 0 0 0 0.15 0 0 0 0.09 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>",
)}")`;
