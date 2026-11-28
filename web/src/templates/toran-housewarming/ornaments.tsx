import type { CSSProperties } from "react";

/**
 * Toran's drawn objects: marigolds, mango leaves, the toran, the carved door,
 * kalash, diya, rangoli, tulsi. All colours are palette custom properties
 * (except the kalash's copper, the coconut and the clay diya, which are what
 * they are in every home). No gradients or ids, so any number of copies can
 * render on one page, on the server or in the browser.
 */

const v = (name: string) => `var(--tr-${name})`;
const sway = (i: number) => ({ "--i": i }) as CSSProperties;

/* ------------------------------------------------------------ flowers + leaves */

export function Marigold({ x, y, r, deep = false }: { x: number; y: number; r: number; deep?: boolean }) {
  const ridge = deep ? v("kumkum") : v("marigold-deep");
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={deep ? v("marigold-deep") : v("marigold")} />
      <circle cx={x} cy={y} r={r * 0.74} fill="none" stroke={ridge} strokeOpacity={0.55} strokeWidth={r * 0.26} strokeDasharray={`${r * 0.22} ${r * 0.3}`} />
      <circle cx={x} cy={y} r={r * 0.36} fill="none" stroke={ridge} strokeOpacity={0.6} strokeWidth={r * 0.22} strokeDasharray={`${r * 0.16} ${r * 0.2}`} />
      <circle cx={x - r * 0.32} cy={y - r * 0.36} r={r * 0.26} fill="#fff" fillOpacity={0.28} />
    </g>
  );
}

/** A mango leaf hanging from (0,0), tip at (0, length). */
export function MangoLeaf({ length, width }: { length: number; width: number }) {
  const L = length;
  const W = width;
  return (
    <g>
      <path d={`M0 0 C ${W} ${L * 0.18} ${W * 0.92} ${L * 0.68} 0 ${L} C ${-W * 0.92} ${L * 0.68} ${-W} ${L * 0.18} 0 0 Z`} fill={v("leaf")} />
      <path d={`M0 0 C ${W} ${L * 0.18} ${W * 0.92} ${L * 0.68} 0 ${L} Z`} fill={v("leaf-deep")} fillOpacity={0.4} />
      <path d={`M0 ${L * 0.04} L0 ${L * 0.9}`} stroke={v("leaf-deep")} strokeWidth={Math.max(0.5, W * 0.1)} strokeLinecap="round" />
    </g>
  );
}

/* ------------------------------------------------------------ the toran */

/** Marigolds packed along the lintel, mango leaves and little marigold tassels hanging from them. */
export function Toran({ className = "" }: { className?: string }) {
  const flowers = Array.from({ length: 18 }, (_, i) => 5.6 + i * 11.4);
  const leaves = Array.from({ length: 9 }, (_, i) => 11 + i * 22.25);
  const tassels = Array.from({ length: 8 }, (_, i) => 22.1 + i * 22.25);
  return (
    <svg viewBox="0 0 200 46" className={className} aria-hidden="true">
      {leaves.map((x, i) => (
        <g key={`l${i}`} transform={`translate(${x} 6)`}>
          <g className="tr-sway" style={sway(i * 2)}>
            <MangoLeaf length={i % 2 ? 30 : 34} width={7.4} />
          </g>
        </g>
      ))}
      {tassels.map((x, i) => (
        <g key={`t${i}`} transform={`translate(${x} 9)`}>
          <g className="tr-sway" style={sway(i * 2 + 1)}>
            <path d="M0 0 V20" stroke={v("kumkum")} strokeWidth={0.6} />
            <Marigold x={0} y={6} r={3.4} deep={i % 2 === 0} />
            <Marigold x={0} y={12.6} r={3.4} deep={i % 2 === 1} />
            <Marigold x={0} y={19.2} r={3.1} deep={i % 2 === 0} />
          </g>
        </g>
      ))}
      <path d="M0 5.6 H200" stroke={v("kumkum")} strokeWidth={1.2} />
      {flowers.map((x, i) => (
        <Marigold key={`f${i}`} x={x} y={5.8} r={5.7} deep={i % 2 === 1} />
      ))}
    </svg>
  );
}

/** A marigold string falling down the side of the door frame. */
export function ToranString({ className = "", count = 11 }: { className?: string; count?: number }) {
  const step = 10.2;
  const h = 8 + count * step + 14;
  return (
    <svg viewBox={`0 0 14 ${h}`} className={className} aria-hidden="true">
      <g transform="translate(7 0)">
        <g className="tr-sway tr-sway-soft" style={sway(3)}>
          <path d={`M0 0 V${6 + count * step}`} stroke={v("kumkum")} strokeWidth={0.7} />
          {Array.from({ length: count }, (_, i) => (
            <Marigold key={i} x={0} y={6 + i * step} r={5.3} deep={i % 2 === 1} />
          ))}
          <g transform={`translate(0 ${4 + count * step})`}>
            <MangoLeaf length={13} width={4} />
          </g>
        </g>
      </g>
    </svg>
  );
}

/** A marigold garland draped over the top of a picture frame, with tassels at the nails. */
export function Garland({ className = "" }: { className?: string }) {
  const n = 25;
  const pts = Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1);
    // Quadratic sag from (8,10) to (292,10) through control (150,92).
    const x = (1 - t) ** 2 * 8 + 2 * (1 - t) * t * 150 + t ** 2 * 292;
    const y = (1 - t) ** 2 * 10 + 2 * (1 - t) * t * 92 + t ** 2 * 10;
    return { x, y };
  });
  const tassel = (x: number, key: string) => (
    <g key={key} transform={`translate(${x} 12)`}>
      <path d="M0 0 V30" stroke={v("kumkum")} strokeWidth={0.8} />
      <Marigold x={0} y={10} r={5.2} deep />
      <Marigold x={0} y={20} r={5.2} />
      <Marigold x={0} y={30} r={4.8} deep />
      <g transform="translate(0 33)">
        <MangoLeaf length={16} width={5} />
      </g>
    </g>
  );
  return (
    <svg viewBox="0 0 300 92" className={className} aria-hidden="true">
      {tassel(8, "a")}
      {tassel(292, "b")}
      <g transform="translate(150 54)">
        <g transform="rotate(-24)">
          <MangoLeaf length={20} width={6} />
        </g>
        <g transform="rotate(24)">
          <MangoLeaf length={20} width={6} />
        </g>
        <MangoLeaf length={24} width={6.5} />
      </g>
      {pts.map((p, i) => (
        <Marigold key={i} x={p.x} y={p.y} r={7.4} deep={i % 2 === 1} />
      ))}
      <circle cx={8} cy={8} r={3.2} fill={v("brass-deep")} />
      <circle cx={292} cy={8} r={3.2} fill={v("brass-deep")} />
    </svg>
  );
}

/** Heading ornament: two mango leaves and a marigold. */
export function Sprig({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 18" className={className} aria-hidden="true">
      <g transform="translate(26 9) rotate(90)">
        <MangoLeaf length={22} width={5.6} />
      </g>
      <g transform="translate(38 9) rotate(-90)">
        <MangoLeaf length={22} width={5.6} />
      </g>
      <Marigold x={32} y={9} r={6.4} />
    </svg>
  );
}

/* ------------------------------------------------------------ the door */

function Stud({ x, y, r = 3.2 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y + 0.6} r={r} fill={v("wood-deep")} fillOpacity={0.6} />
      <circle cx={x} cy={y} r={r} fill={v("brass-deep")} />
      <circle cx={x - 0.25} cy={y - 0.25} r={r * 0.8} fill={v("brass")} />
      <circle cx={x - r * 0.32} cy={y - r * 0.32} r={r * 0.3} fill={v("brass-lit")} />
    </g>
  );
}

function archPanel(x: number, y: number, w: number, h: number, rise: number) {
  return `M${x} ${y + h} V${y + rise} Q${x} ${y} ${x + w / 2} ${y} Q${x + w} ${y} ${x + w} ${y + rise} V${y + h} Z`;
}
function rectPanel(x: number, y: number, w: number, h: number) {
  return `M${x} ${y} H${x + w} V${y + h} H${x} Z`;
}

function Panel({ d, inner }: { d: string; inner: string }) {
  return (
    <g>
      <path d={d} fill={v("wood-deep")} fillOpacity={0.38} />
      <path d={d} fill="none" stroke={v("wood-deep")} strokeWidth={2.2} strokeOpacity={0.85} />
      <path d={inner} fill={v("wood")} />
      <path d={inner} fill="none" stroke={v("wood-lit")} strokeWidth={1.1} strokeOpacity={0.75} />
    </g>
  );
}

function Lotus({ cx, cy, size, petals = 8 }: { cx: number; cy: number; size: number; petals?: number }) {
  const s = size;
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <circle r={s * 1.18} fill="none" stroke={v("wood-deep")} strokeOpacity={0.7} strokeWidth={0.9} strokeDasharray="1.2 2.2" strokeLinecap="round" />
      {Array.from({ length: petals }, (_, k) => (
        <path
          key={k}
          transform={`rotate(${(360 / petals) * k})`}
          d={`M0 ${-s * 0.18} C ${s * 0.3} ${-s * 0.36} ${s * 0.26} ${-s * 0.82} 0 ${-s} C ${-s * 0.26} ${-s * 0.82} ${-s * 0.3} ${-s * 0.36} 0 ${-s * 0.18} Z`}
          fill={v("wood-lit")}
          fillOpacity={0.35}
          stroke={v("wood-deep")}
          strokeWidth={1}
        />
      ))}
      <Stud x={0} y={0} r={Math.max(2.4, s * 0.17)} />
    </g>
  );
}

/** The carved front of the left door leaf (viewBox 100×309). The right leaf mirrors it in CSS. */
export function DoorLeafFace() {
  const x = 14;
  const w = 72;
  const rails = [7, 103, 213, 302];
  return (
    <svg viewBox="0 0 100 309" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
      {/* hinge straps on the outer edge */}
      <rect x={0} y={34} width={12} height={5} fill={v("brass-deep")} />
      <rect x={0} y={268} width={12} height={5} fill={v("brass-deep")} />
      <Panel d={archPanel(x, 14, w, 82, 26)} inner={archPanel(x + 5, 19, w - 10, 72, 22)} />
      <Panel d={rectPanel(x, 110, w, 96)} inner={rectPanel(x + 5, 115, w - 10, 86)} />
      <Panel d={rectPanel(x, 220, w, 76)} inner={rectPanel(x + 5, 225, w - 10, 66)} />
      <Lotus cx={50} cy={60} size={15} petals={6} />
      <Lotus cx={50} cy={158} size={22} />
      {[29, 50, 71].map((cx) => (
        <g key={cx}>
          <path d={`M${cx} 246 L${cx + 9} 258 L${cx} 270 L${cx - 9} 258 Z`} fill={v("wood-lit")} fillOpacity={0.3} stroke={v("wood-deep")} strokeWidth={1} />
          <Stud x={cx} y={258} r={2.4} />
        </g>
      ))}
      {rails.map((y) => [14, 32, 50, 68, 86].map((cx) => <Stud key={`${y}-${cx}`} x={cx} y={y} />))}
      {/* meeting stile */}
      <rect x={93} y={0} width={7} height={309} fill={v("wood-deep")} fillOpacity={0.5} />
      <rect x={93} y={0} width={1} height={309} fill={v("wood-lit")} fillOpacity={0.6} />
      {/* kunda knocker */}
      <g>
        <circle cx={84} cy={150} r={5.2} fill={v("brass-deep")} />
        <circle cx={84} cy={150} r={4} fill={v("brass")} />
        <circle cx={84} cy={150} r={1.4} fill={v("brass-deep")} />
        <circle cx={84} cy={163.5} r={9.5} fill="none" stroke={v("wood-deep")} strokeOpacity={0.55} strokeWidth={3.2} transform="translate(0.8 1.2)" />
        <circle cx={84} cy={163.5} r={9.5} fill="none" stroke={v("brass-deep")} strokeWidth={3.2} />
        <circle cx={84} cy={163.5} r={9.5} fill="none" stroke={v("brass")} strokeWidth={2} />
        <path d="M76.5 159 A9.5 9.5 0 0 1 81 154.6" fill="none" stroke={v("brass-lit")} strokeWidth={1} strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** The plain battened back of a leaf, seen once it has swung past the wall. */
export function DoorLeafBack() {
  return (
    <svg viewBox="0 0 100 309" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
      {[25, 50, 75].map((x) => (
        <rect key={x} x={x} y={0} width={0.8} height={309} fill="#000" fillOpacity={0.25} />
      ))}
      {[40, 150, 262].map((y) => (
        <g key={y}>
          <rect x={4} y={y} width={92} height={16} fill={v("wood")} />
          <rect x={4} y={y + 15} width={92} height={2} fill="#000" fillOpacity={0.3} />
          <Stud x={12} y={y + 8} r={2} />
          <Stud x={88} y={y + 8} r={2} />
        </g>
      ))}
    </svg>
  );
}

/** The carved frame (chaukhat) and lintel around the doorway, viewBox 140×200. Opening: x 14–126, y 24–197. */
export function DoorFrame() {
  const beads = Array.from({ length: 27 }, (_, i) => 30 + i * 6.2);
  const diamonds = Array.from({ length: 15 }, (_, i) => 9 + i * 8.7);
  return (
    <svg viewBox="0 0 140 200" className="absolute inset-0 h-full w-full" aria-hidden="true">
      {/* jambs */}
      {[4, 126].map((x) => (
        <g key={x}>
          <rect x={x} y={20} width={10} height={177} fill={v("wood")} />
          <rect x={x + 3} y={24} width={4} height={164} fill={v("wood-deep")} fillOpacity={0.45} />
          {beads.map((y) => (
            <circle key={y} cx={x + 5} cy={y} r={1.25} fill={v("wood-lit")} fillOpacity={0.9} />
          ))}
          <rect x={x - 1.5} y={186} width={13} height={11} fill={v("wood-deep")} />
          <rect x={x - 1.5} y={186} width={13} height={1.2} fill={v("wood-lit")} fillOpacity={0.6} />
          {/* reveal shadow inside the opening */}
          <rect x={x === 4 ? 14 : 124} y={24} width={2} height={173} fill="#000" fillOpacity={0.28} />
        </g>
      ))}
      {/* lintel */}
      <rect x={0} y={4} width={140} height={20} fill={v("wood")} />
      <rect x={0} y={0} width={140} height={4.5} fill={v("wood-deep")} />
      <rect x={0} y={4.5} width={140} height={0.9} fill={v("wood-lit")} fillOpacity={0.6} />
      <rect x={4} y={8} width={132} height={12} fill={v("wood-deep")} fillOpacity={0.4} />
      {diamonds.map((x, i) =>
        Math.abs(x - 70) < 12 ? null : (
          <path key={i} d={`M${x} 10.2 L${x + 3.6} 14 L${x} 17.8 L${x - 3.6} 14 Z`} fill={v("wood-lit")} fillOpacity={0.75} />
        ),
      )}
      <circle cx={70} cy={14} r={9} fill={v("wood")} stroke={v("wood-deep")} strokeWidth={1} />
      <Lotus cx={70} cy={14} size={6.6} />
      <rect x={14} y={23} width={112} height={2} fill="#000" fillOpacity={0.3} />
    </svg>
  );
}

/** What you see through the open door: a hanging brass lamp and the far wall of the hall. viewBox 112×173. */
export function Interior() {
  return (
    <svg viewBox="0 0 112 173" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <path d="M30 150 V78 Q30 58 56 58 Q82 58 82 78 V150 Z" fill={v("glow-deep")} fillOpacity={0.35} />
      <path d="M0 150 H112 V173 H0 Z" fill={v("wood-deep")} fillOpacity={0.35} />
      <path d="M0 150 H112" stroke={v("wood-deep")} strokeOpacity={0.4} strokeWidth={1} />
      <path d="M56 0 V36" stroke={v("brass-deep")} strokeWidth={0.9} strokeDasharray="2 1.4" />
      <circle cx={56} cy={34} r={18} fill="#fff" fillOpacity={0.22} />
      <path d="M46 38 Q56 47 66 38 Z" fill={v("brass")} stroke={v("brass-deep")} strokeWidth={0.8} />
      <path d="M56 26 C58.5 30 59 33 56 36 C53 33 53.5 30 56 26 Z" fill="#FFF3C9" />
      <ellipse cx={56} cy={162} rx={30} ry={5} fill="#fff" fillOpacity={0.18} />
    </svg>
  );
}

/* ------------------------------------------------------------ at the threshold */

/** A purna kalash: copper pot, mango leaves, a coconut wrapped in red, mauli at the neck. viewBox 60×100. */
export function Kalash({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 100" className={className} aria-hidden="true">
      <ellipse cx={30} cy={96} rx={22} ry={3.2} fill="#000" fillOpacity={0.22} />
      {[-62, -32, 32, 62, 0].map((a) => (
        <g key={a} transform={`translate(30 42) rotate(${180 + a})`}>
          <MangoLeaf length={a === 0 ? 24 : 27} width={6.4} />
        </g>
      ))}
      <ellipse cx={30} cy={30} rx={11.5} ry={13.5} fill="#7A4A26" />
      <path d="M22 22 Q30 26 38 22" fill="none" stroke="#5A3418" strokeWidth={0.9} />
      <path d="M21 30 Q30 34 39 30" fill="none" stroke="#5A3418" strokeWidth={0.9} />
      <path d="M27 17.5 L29 11 M30 17 L30.5 10 M33 17.5 L32.5 11" stroke="#5A3418" strokeWidth={1.2} strokeLinecap="round" />
      <path d="M18.6 33 Q30 39.5 41.4 33 L40 38.5 Q30 43.5 20 38.5 Z" fill={v("kumkum")} />
      <path d="M20 37 Q30 42 40 37" fill="none" stroke={v("marigold")} strokeWidth={0.8} strokeDasharray="1.4 1.2" />
      <ellipse cx={30} cy={44} rx={12.5} ry={3.2} fill="#D58A4F" />
      <path d="M18 45 L20.5 50 H39.5 L42 45 Z" fill="#B5622D" />
      <path d="M20.5 50 C 3 58 4 86 22 92 H38 C56 86 57 58 39.5 50 Z" fill="#B5622D" />
      <path d="M39.5 50 C57 58 56 86 38 92 H34 C47 84 48 60 36 50 Z" fill="#7D3A16" fillOpacity={0.55} />
      <ellipse cx={20} cy={66} rx={3.4} ry={9} fill="#E7A671" fillOpacity={0.6} transform="rotate(14 20 66)" />
      <path d="M20 50.6 H40" stroke={v("kumkum")} strokeWidth={1.6} />
      <path d="M20.6 52.4 H39.4" stroke={v("marigold")} strokeWidth={1.1} />
      {[24, 30, 36].map((x) => (
        <circle key={x} cx={x} cy={70} r={1.6} fill={v("kumkum")} />
      ))}
      <circle cx={30} cy={76} r={1.6} fill={v("marigold")} />
      <ellipse cx={30} cy={92} rx={10} ry={2.2} fill="#7D3A16" />
    </svg>
  );
}

/** A clay diya with its flame (the flame flickers on the gate). viewBox 30×30. */
export function Diya({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 30 30" className={className} aria-hidden="true">
      <circle cx={15} cy={14} r={10} fill="#FFD36B" fillOpacity={0.22} className="tr-halo" />
      <g className="tr-flame">
        <path d="M15 4.5 C18.5 10 19.2 14 15 18.5 C10.8 14 11.5 10 15 4.5 Z" fill="#FFC44D" />
        <path d="M15 9.5 C16.7 12.5 16.8 14.6 15 17 C13.2 14.6 13.3 12.5 15 9.5 Z" fill="#FFF4CF" />
      </g>
      <path d="M2.5 18.5 C5 26.5 25 26.5 27.5 18.5 C22 20.6 8 20.6 2.5 18.5 Z" fill="#A4462A" />
      <path d="M2.5 18.5 C8 20.6 22 20.6 27.5 18.5" fill="none" stroke="#7A2E18" strokeWidth={0.9} />
      <ellipse cx={15} cy={27.6} rx={10} ry={1.4} fill="#000" fillOpacity={0.22} />
    </svg>
  );
}

/**
 * The rangoli, seen from above (viewBox −100…100). On the gate it is squashed
 * flat onto the floor by its container.
 */
export function Rangoli({ className = "", flat = false }: { className?: string; flat?: boolean }) {
  const ring = (n: number) => Array.from({ length: n }, (_, k) => (360 / n) * k);
  return (
    <svg viewBox="-100 -100 200 200" preserveAspectRatio={flat ? "none" : "xMidYMid meet"} className={className} aria-hidden="true">
      {ring(16).map((a, k) => (
        <path key={`o${a}`} transform={`rotate(${a})`} d="M0 -66 C12 -74 12 -88 0 -97 C-12 -88 -12 -74 0 -66 Z" fill={k % 2 ? v("marigold-deep") : v("marigold")} />
      ))}
      <circle r={68} fill={v("kumkum")} />
      {ring(28).map((a) => (
        <circle key={`d${a}`} transform={`rotate(${a})`} cy={-63} r={1.9} fill={v("paper")} />
      ))}
      {ring(8).map((a) => (
        <path key={`g${a}`} transform={`rotate(${a})`} d="M0 -26 C18 -36 16 -54 0 -60 C-16 -54 -18 -36 0 -26 Z" fill={v("leaf")} />
      ))}
      {ring(8).map((a) => (
        <path key={`w${a}`} transform={`rotate(${a + 22.5})`} d="M0 -32 C7 -38 7 -48 0 -54 C-7 -48 -7 -38 0 -32 Z" fill={v("paper")} />
      ))}
      <circle r={27} fill={v("marigold")} />
      {ring(8).map((a) => (
        <path key={`k${a}`} transform={`rotate(${a})`} d="M0 -6 C7 -11 7 -20 0 -25 C-7 -20 -7 -11 0 -6 Z" fill={v("kumkum")} />
      ))}
      <circle r={7} fill={v("paper")} />
      <circle r={3} fill={v("kumkum")} />
      {ring(40).map((a) => (
        <circle key={`c${a}`} transform={`rotate(${a})`} cy={-99} r={1.4} fill={v("paper")} fillOpacity={0.9} />
      ))}
    </svg>
  );
}

/** A tulsi vrindavan in the angan: painted pedestal, a diya in its niche, the plant. viewBox 80×112. */
export function Tulsi({ className = "" }: { className?: string }) {
  const leaves: [number, number, number][] = [
    [33, 30, -40], [28, 22, -60], [36, 18, -20], [31, 12, -50], [40, 9, 0],
    [47, 30, 40], [52, 22, 60], [44, 18, 20], [49, 12, 50], [40, 24, 0],
    [24, 32, -70], [56, 32, 70], [38, 36, -10], [43, 36, 10],
  ];
  return (
    <svg viewBox="0 0 80 112" className={className} aria-hidden="true">
      <path d="M40 46 C39 34 36 24 30 14 M40 46 C41 32 44 22 50 13 M40 46 V6" fill="none" stroke={v("leaf-deep")} strokeWidth={1.3} strokeLinecap="round" />
      {leaves.map(([x, y, r], i) => (
        <ellipse key={i} cx={x} cy={y} rx={4.2} ry={2.3} transform={`rotate(${r} ${x} ${y})`} fill={i % 3 === 0 ? v("leaf-deep") : v("leaf")} />
      ))}
      {[[30, 12], [40, 5], [50, 11]].map(([x, y]) => (
        <path key={x} d={`M${x} ${y} l-1.4 -6 l2.8 0 Z`} fill={v("leaf-deep")} />
      ))}
      <rect x={14} y={44} width={52} height={8} fill={v("paper")} stroke={v("kumkum")} strokeWidth={1.2} />
      <rect x={19} y={52} width={42} height={42} fill={v("paper")} stroke={v("kumkum")} strokeWidth={1.2} />
      <rect x={12} y={94} width={56} height={13} fill={v("paper")} stroke={v("kumkum")} strokeWidth={1.2} />
      <path d="M31 88 V70 Q31 62 40 62 Q49 62 49 70 V88 Z" fill={v("wood-deep")} fillOpacity={0.85} />
      <path d="M40 74 C41.6 77 41.8 79 40 81 C38.2 79 38.4 77 40 74 Z" fill="#FFC44D" />
      <path d="M36 83 Q40 86 44 83 Z" fill="#A4462A" />
      {[23, 57].map((x) => (
        <circle key={x} cx={x} cy={58} r={1.5} fill={v("kumkum")} />
      ))}
      <path d="M16 100.5 H64" stroke={v("kumkum")} strokeWidth={0.8} strokeDasharray="2 2.4" />
    </svg>
  );
}

/* ------------------------------------------------------------ textures */

const svgUrl = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

/** Fine grain, like brushed lime plaster. */
export const GRAIN = svgUrl(
  `<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.075 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`,
);
