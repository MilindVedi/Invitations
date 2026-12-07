import type { CSSProperties } from "react";
import { hashString, seeded } from "../kit/random";

/**
 * The quiet botanical pieces around the trunk: banyan aerial roots hanging
 * from a branch (section dividers), a pressed banyan leaf (event cards and the
 * closing) and a small ring glyph that marks each story moment — one more ring
 * for each moment, because the story only grows.
 */

const f = (n: number) => n.toFixed(1);

/**
 * A banyan bough reaching in from one side, tapering as it goes, a few leaves
 * at its tip and aerial roots hanging from its underside — long and short,
 * fading towards the ground. Seeded by `seed`, so each divider hangs its own way.
 */
export function Roots({ seed, className = "" }: { seed: string; className?: string }) {
  const rand = seeded(hashString(seed));
  const between = (a: number, b: number) => a + (b - a) * rand();
  const flip = rand() < 0.5;
  const lift = between(5, 10);
  // Centre line of the bough from x = 8 (thick, where it leaves the trunk) to x = 300 (its tip).
  const y = (x: number) => 20 - lift * Math.sin((Math.PI * (x - 8)) / 300) + (x - 8) * 0.012;
  const half = (x: number) => 3.4 - 2.7 * ((x - 8) / 292);
  const xs = Array.from({ length: 25 }, (_, i) => 8 + (292 * i) / 24);
  const top = xs.map((x) => `${f(x)} ${f(y(x) - half(x))}`);
  const bottom = xs.map((x) => `${f(x)} ${f(y(x) + half(x))}`).reverse();
  const bough = `M${top.join("L")}L${bottom.join("L")}Z`;

  const count = 7 + Math.floor(rand() * 4);
  const roots = Array.from({ length: count }, (_, i) => {
    const x = 26 + (250 * (i + between(0.2, 0.8))) / count;
    const y0 = y(x) + half(x) - 0.4;
    const len = between(18, 62) * (1 - 0.35 * (i / count));
    const sway = between(-2.5, 2.5);
    const mid = { x: x + sway * 0.5, y: y0 + len * 0.6 };
    const end = { x: x + sway, y: y0 + len };
    return {
      upper: `M${f(x)} ${f(y0)}Q${f(x + between(-1.5, 1.5))} ${f(y0 + len * 0.3)} ${f(mid.x)} ${f(mid.y)}`,
      lower: `M${f(mid.x)} ${f(mid.y)}Q${f(mid.x + sway * 0.4)} ${f(y0 + len * 0.82)} ${f(end.x)} ${f(end.y)}`,
      w: Number(between(0.75, 1.15).toFixed(2)),
    };
  });
  const leaves = [
    { x: 300, a: between(-20, 10), s: 1 },
    { x: 288, a: between(-80, -55), s: 0.85 },
    { x: 280, a: between(40, 70), s: 0.8 },
    { x: 238, a: between(-70, -40), s: 0.75 },
    { x: 196, a: between(-60, -35), s: 0.7 },
  ];

  return (
    <svg className={`by-roots ${className}`} viewBox="0 0 320 90" aria-hidden="true" focusable="false">
      <g transform={flip ? "translate(320 0) scale(-1 1)" : undefined}>
        {roots.map((r, i) => (
          <g key={i} fill="none" stroke="currentColor" strokeWidth={r.w} strokeLinecap="round">
            <path d={r.upper} />
            <path d={r.lower} opacity={0.45} />
          </g>
        ))}
        <path d={bough} fill="currentColor" />
        {leaves.map((l, i) => (
          <path
            key={i}
            d="M0 0C-4.5-3-6-10-3.5-15C-1.5-17.5 1.5-17.5 3.5-15C6-10 4.5-3 0 0Z"
            fill="var(--by-leaf)"
            opacity={0.88}
            transform={`translate(${f(l.x)} ${f(y(l.x))}) rotate(${f(90 + l.a)}) scale(${l.s})`}
          />
        ))}
      </g>
    </svg>
  );
}

/**
 * A pressed banyan leaf: broad, leathery, blunt at the tip, with a pale
 * midrib, a strong basal pair of veins and four pairs above.
 */
export function Leaf({ className = "", style }: { className?: string; style?: CSSProperties }) {
  const veins = [
    [74, 14, 58],
    [62, 20, 46],
    [50, 21, 35],
    [38, 19, 25],
    [27, 14, 16],
  ];
  return (
    <svg className={`by-leaf ${className}`} style={style} viewBox="0 0 60 96" aria-hidden="true" focusable="false">
      <path d="M30 94C30.6 89 30.6 85 30 80" stroke="var(--by-leaf)" strokeWidth={2.4} strokeLinecap="round" fill="none" />
      <path d="M30 81C13 80 4 66 4.5 48C5 28 15 10 30 5C45 10 55 28 55.5 48C56 66 47 80 30 81Z" fill="var(--by-leaf)" />
      <g stroke="var(--by-vein)" fill="none" strokeLinecap="round" opacity={0.85}>
        <path d="M30 82L30 9" strokeWidth={1.3} />
        {veins.map(([y, dx, ey], i) => (
          <g key={i} strokeWidth={i === 0 ? 1 : 0.7}>
            <path d={`M30 ${y}Q${30 - dx * 0.55} ${y - 3} ${30 - dx} ${ey}`} />
            <path d={`M30 ${y}Q${30 + dx * 0.55} ${y - 3} ${30 + dx} ${ey}`} />
          </g>
        ))}
      </g>
    </svg>
  );
}

/** `count` growth rings round a pith — slightly out of round, like a twig cut across. */
export function RingGlyph({ count, seed }: { count: number; seed: string }) {
  const rand = seeded(hashString(seed));
  const n = Math.max(1, Math.min(7, count));
  const step = 14 / n;
  const rings = Array.from({ length: n }, (_, i) => {
    const r = 3 + step * (i + 1);
    const rx = r * (1 + (rand() - 0.5) * 0.08);
    const ry = r * (1 + (rand() - 0.5) * 0.08);
    return { rx, ry, dx: (rand() - 0.5) * 0.6 * (i / n) };
  });
  return (
    <svg className="by-glyph" viewBox="-19 -19 38 38" aria-hidden="true" focusable="false">
      <circle r={18} fill="var(--by-heart)" opacity={0.18} />
      {rings.map((r, i) => (
        <ellipse key={i} cx={f(r.dx)} cy={0} rx={f(r.rx)} ry={f(r.ry)} fill="none" stroke="var(--by-ink-soft)" strokeWidth={i === n - 1 ? 1.4 : 0.9} />
      ))}
      <circle r={1.6} fill="var(--by-ink-soft)" />
    </svg>
  );
}
