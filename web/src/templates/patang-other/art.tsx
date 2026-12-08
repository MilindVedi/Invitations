import type { CSSProperties } from "react";

/**
 * The drawn things: the patang, the charkhi (spool), the far terraces and the
 * small kites in the distance. All plain SVG in palette colours, no ids, so any
 * number can share a page and render the same on server and client.
 */

/**
 * A classic Indian patang: a near-square tissue diamond on a straight bamboo
 * spine (dhaddha) and a bent bow (kamaan), a contrasting cap and bottom patch,
 * and the small triangular tail (phudna). `letters` are painted across the
 * lower half. viewBox 0 0 100 130; the bridle sits at (50, 49).
 */
export function Kite({ letters = [], className, style }: { letters?: string[]; className?: string; style?: CSSProperties }) {
  const two = letters.length > 1;
  return (
    <svg viewBox="0 0 100 130" className={className} style={style} aria-hidden="true" focusable="false">
      {/* tail */}
      <path d="M50 100 L39 126 L50 120 L61 126 Z" fill="var(--pt-paper-cap)" stroke="var(--pt-bamboo)" strokeOpacity="0.35" strokeWidth="0.6" />
      {/* body */}
      <path d="M50 2 L98 47 L50 104 L2 47 Z" fill="var(--pt-paper)" />
      {/* cap and bottom patch */}
      <path d="M50 2 L70.6 21.3 L50 31 L29.4 21.3 Z" fill="var(--pt-paper-cap)" />
      <path d="M50 104 L38.5 90.3 L50 84 L61.5 90.3 Z" fill="var(--pt-paper-cap)" />
      {/* light through tissue: the upper-left panes catch the sun */}
      <path d="M50 2 L2 47 L50 47 Z" fill="#fff" opacity="0.13" />
      <path d="M50 47 L98 47 L50 104 Z" fill="#000" opacity="0.07" />
      {/* creases from folding */}
      <path d="M2 47 L98 47 M26 24.5 L74 75.5 M74 24.5 L26 75.5" stroke="#fff" strokeOpacity="0.16" strokeWidth="0.5" fill="none" />
      {/* the paper folded over the edge thread */}
      <path d="M50 2 L98 47 L50 104 L2 47 Z" fill="none" stroke="var(--pt-bamboo)" strokeOpacity="0.45" strokeWidth="1" strokeLinejoin="round" />
      {/* bamboo */}
      <path d="M50 1.5 L50 104" stroke="var(--pt-bamboo)" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M3.5 46 Q50 9 96.5 46" stroke="var(--pt-bamboo)" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      {/* bridle knots */}
      <circle cx="50" cy="28" r="1.3" fill="var(--pt-bamboo)" />
      <circle cx="50" cy="72" r="1.3" fill="var(--pt-bamboo)" />
      {letters.length > 0 ? (
        <text
          x="50"
          y={two ? 70 : 72}
          textAnchor="middle"
          dominantBaseline="middle"
          className="pt-kite-paint"
          fontSize={two ? 21 : 31}
          fill="var(--pt-paint)"
        >
          {two ? (
            <>
              {letters[0]}
              <tspan fontSize="14" dy="-1">
                &amp;
              </tspan>
              <tspan dy="1">{letters[1]}</tspan>
            </>
          ) : (
            letters[0]
          )}
        </text>
      ) : null}
    </svg>
  );
}

/** A charkhi standing on its handle: wooden rims, a barrel wound with manja. viewBox 0 0 44 70; the thread leaves at (37, 27). */
export function Charkhi({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 70" className={className} aria-hidden="true" focusable="false">
      <rect x="20" y="0" width="4" height="12" rx="2" fill="var(--pt-bamboo)" />
      <path d="M9 16 H35 Q38.5 33 35 50 H9 Q5.5 33 9 16 Z" fill="var(--pt-manja)" />
      <path d="M8 21 H36 M7.2 26 H36.8 M7 31 H37 M7 36 H37 M7.2 41 H36.8 M8 46 H36" stroke="#fff" strokeOpacity="0.22" strokeWidth="0.8" />
      <rect x="5" y="11" width="34" height="5" rx="2.5" fill="var(--pt-bamboo)" />
      <rect x="5" y="50" width="34" height="5" rx="2.5" fill="var(--pt-bamboo)" />
      <rect x="20" y="55" width="4" height="15" rx="2" fill="var(--pt-bamboo)" />
    </svg>
  );
}

/** Section divider: a charkhi on its side, a length of manja unwinding to the right. */
export function SpoolRule({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 30" className={className} aria-hidden="true" focusable="false" preserveAspectRatio="xMinYMid meet">
      <path d="M40 6 C 95 3, 130 25, 218 15" stroke="var(--pt-manja)" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      <rect x="0" y="13" width="10" height="4" rx="2" fill="var(--pt-bamboo)" />
      <path d="M14 5 V25 Q31 28.5 48 25 V5 Q31 1.5 14 5 Z" fill="var(--pt-manja)" />
      <path d="M19 4.6 V25.4 M24 4.2 V25.8 M29 4 V26 M34 4 V26 M39 4.2 V25.8 M44 4.6 V25.4" stroke="#fff" strokeOpacity="0.22" strokeWidth="0.8" />
      <rect x="9" y="2" width="5" height="26" rx="2.5" fill="var(--pt-bamboo)" />
      <rect x="48" y="2" width="5" height="26" rx="2.5" fill="var(--pt-bamboo)" />
      <rect x="53" y="13" width="10" height="4" rx="2" fill="var(--pt-bamboo)" />
    </svg>
  );
}

/** A kite far off over another terrace, its string trailing down out of sight. viewBox 0 0 20 44. */
export function DistantKite({ className, style, cap = false }: { className?: string; style?: CSSProperties; cap?: boolean }) {
  return (
    <svg viewBox="0 0 20 44" className={className} style={style} aria-hidden="true" focusable="false">
      <path d="M10 11 Q15 28 5 44" stroke="var(--pt-ink)" strokeOpacity="0.28" strokeWidth="0.45" fill="none" />
      <path d="M10 19 L8 24 L10 23 L12 24 Z" fill={cap ? "var(--pt-paper)" : "var(--pt-paper-cap)"} />
      <path d="M10 0 L19.5 8.6 L10 20 L0.5 8.6 Z" fill={cap ? "var(--pt-paper-cap)" : "var(--pt-paper)"} />
      <path d="M10 0 V20 M1 8.4 Q10 1.5 19 8.4" stroke="var(--pt-bamboo)" strokeOpacity="0.6" strokeWidth="0.6" fill="none" />
    </svg>
  );
}

/** Far terraces of the old city: flat roofs at different heights, water tanks, a stair room or two. viewBox 0 0 1200 120, bottom-aligned. */
const BLOCKS: [x: number, w: number, h: number, tank?: number][] = [
  [0, 70, 58, 1],
  [66, 96, 44],
  [158, 60, 76, 2],
  [214, 120, 52],
  [330, 70, 88, 1],
  [396, 110, 60],
  [500, 64, 70, 2],
  [560, 130, 48, 1],
  [686, 74, 82],
  [756, 100, 56, 2],
  [852, 66, 92, 1],
  [914, 120, 62],
  [1030, 70, 74, 2],
  [1096, 104, 50, 1],
];

export function Terraces({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1200 120" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden="true" focusable="false">
      <g fill="var(--pt-roof-far)">
        {BLOCKS.map(([x, w, h, tank]) => (
          <g key={x}>
            <rect x={x} y={120 - h} width={w} height={h} />
            {/* parapet lip */}
            <rect x={x - 2} y={120 - h - 4} width={w + 4} height={4} />
            {tank === 1 ? <rect x={x + w * 0.55} y={120 - h - 22} width={22} height={18} rx={3} /> : null}
            {tank === 2 ? <rect x={x + 8} y={120 - h - 20} width={26} height={16} /> : null}
          </g>
        ))}
      </g>
    </svg>
  );
}
