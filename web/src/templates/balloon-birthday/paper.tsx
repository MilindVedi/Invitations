import type { CSSProperties, ReactNode } from "react";
import { seeded } from "../kit/random";

/**
 * The paper cut-outs. Flat fills only — depth comes from stacking and the
 * tinted foam-tape shadows in balloon.css. Pure SVG/markup, safe to render on
 * the server and in the browser.
 */

export type Paper = "c1" | "c2" | "c3" | "paper";

export const paperFill = (paper: Paper) => (paper === "paper" ? "var(--bp-paper)" : `var(--bp-${paper})`);
export const paperDeep = (paper: Paper) =>
  paper === "paper" ? "color-mix(in srgb, var(--bp-ink) 16%, var(--bp-paper))" : `var(--bp-${paper}-deep)`;

/* ------------------------------------------------------------------ balloon */

const BODY = "M50 3C77.6 3 96 25.4 96 53.5C96 81 74.8 104.2 53.4 110.2Q50 111.2 46.6 110.2C25.2 104.2 4 81 4 53.5C4 25.4 22.4 3 50 3Z";
const FOLD = "M50 3C77.6 3 96 25.4 96 53.5C96 81 74.8 104.2 53.4 110.2Q51.7 110.7 50 110.7Z";
const KNOT = "M44.5 120.5L50 109.5L55.5 120.5Q50 123.5 44.5 120.5Z";
/** Where the string ties on, as a fraction of the balloon's height. */
export const BALLOON_KNOT = 121 / 130;
export const BALLOON_RATIO = 1.3;

/** A folded-paper balloon: the right half is a shade darker, as if creased and lit from the left. */
export function BalloonShape({ paper, className, style }: { paper: Paper; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 100 130" className={className} style={style} aria-hidden="true" focusable="false">
      <path d={BODY} fill={paperFill(paper)} />
      <path d={FOLD} fill={paperDeep(paper)} opacity={paper === "paper" ? 0.5 : 0.3} />
      <ellipse cx="28" cy="34" rx="7.5" ry="15" transform="rotate(26 28 34)" fill="#fff" opacity={paper === "paper" ? 0.9 : 0.4} />
      <path d={KNOT} fill={paperDeep(paper)} />
    </svg>
  );
}

/* ------------------------------------------------------------------ sky things */

const CLOUD = "M24 82C8 82 4 62 20 56C16 36 42 26 58 38C64 14 102 6 118 30C130 16 160 22 160 46C182 42 198 62 186 76C183 80 178 82 172 82Z";

export function Cloud({ className, style, flip = false }: { className?: string; style?: CSSProperties; flip?: boolean }) {
  return (
    <svg viewBox="0 0 200 90" className={`bp-lift ${className ?? ""}`} style={style} aria-hidden="true" focusable="false">
      <path d={CLOUD} fill="var(--bp-paper)" transform={flip ? "translate(200 0) scale(-1 1)" : undefined} />
    </svg>
  );
}

export function Sun({ className, style }: { className?: string; style?: CSSProperties }) {
  const rays = Array.from({ length: 12 }, (_, i) => i * 30);
  return (
    <svg viewBox="-60 -60 120 120" className={`bp-lift ${className ?? ""}`} style={style} aria-hidden="true" focusable="false">
      {rays.map((deg) => (
        <path key={deg} d="M-5.5 -38 Q0 -58 5.5 -38 Z" fill="var(--bp-sun)" transform={`rotate(${deg})`} />
      ))}
      <circle r="31" fill="var(--bp-sun)" />
      <path d="M0 -31A31 31 0 0 0 0 31Z" fill="#fff" opacity="0.18" />
    </svg>
  );
}

const HILLS = {
  far: "M0 70C50 30 110 26 170 48C230 70 290 36 340 30C370 27 390 34 400 40V120H0Z",
  near: "M0 92C70 64 140 66 210 84C270 99 330 74 400 70V120H0Z",
  front: "M0 108C90 92 190 94 290 104C340 109 375 104 400 98V120H0Z",
};

/** Three layers of cut paper hills; the front one is the page's own paper so the scene runs into the page. */
export function Hills({ className = "", front = "var(--bp-paper)", layerClass = "" }: { className?: string; front?: string; layerClass?: string }) {
  const layers: [keyof typeof HILLS, string][] = [
    ["far", "var(--bp-hill-far)"],
    ["near", "var(--bp-hill-near)"],
    ["front", front],
  ];
  return (
    <div className={`bp-hills ${className}`} aria-hidden="true">
      {layers.map(([key, fill], i) => (
        <svg
          key={key}
          viewBox="0 0 400 120"
          preserveAspectRatio="none"
          className={`bp-hill bp-hill-${key} ${layerClass}`}
          style={{ "--d": `${i * 90}ms` } as CSSProperties}
          focusable="false"
        >
          <path d={HILLS[key]} fill={fill} />
        </svg>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ bunting */

const FLAG_COLOURS = ["var(--bp-c1)", "var(--bp-c2)", "var(--bp-c3)", "var(--bp-paper)"];

/** Paper flags strung in swags across the top. Positions follow the string's curve. */
export function Bunting({ swags, className = "" }: { swags: number; className?: string }) {
  const W = 200;
  const sag = 24;
  const perSwag = 5;
  const flags: { points: string; fill: string }[] = [];
  const strings: string[] = [];
  for (let s = 0; s < swags; s++) {
    const x0 = s * W;
    const p0 = { x: x0, y: 4 };
    const c = { x: x0 + W / 2, y: 4 + sag * 2 };
    const p2 = { x: x0 + W, y: 4 };
    strings.push(`M${p0.x} ${p0.y}Q${c.x} ${c.y} ${p2.x} ${p2.y}`);
    for (let k = 0; k < perSwag; k++) {
      const t = (k + 0.5) / perSwag;
      const x = (1 - t) ** 2 * p0.x + 2 * (1 - t) * t * c.x + t ** 2 * p2.x;
      const y = (1 - t) ** 2 * p0.y + 2 * (1 - t) * t * c.y + t ** 2 * p2.y;
      const dx = 2 * (1 - t) * (c.x - p0.x) + 2 * t * (p2.x - c.x);
      const dy = 2 * (1 - t) * (c.y - p0.y) + 2 * t * (p2.y - c.y);
      const a = Math.atan2(dy, dx);
      const local: [number, number][] = [
        [-15, 0],
        [15, 0],
        [0, 34],
      ];
      const points = local
        .map(([lx, ly]) => `${(x + lx * Math.cos(a) - ly * Math.sin(a)).toFixed(1)},${(y + lx * Math.sin(a) + ly * Math.cos(a)).toFixed(1)}`)
        .join(" ");
      flags.push({ points, fill: FLAG_COLOURS[(s * perSwag + k) % FLAG_COLOURS.length] });
    }
  }
  return (
    <svg viewBox={`0 0 ${swags * W} 70`} className={`bp-bunting ${className}`} aria-hidden="true" focusable="false">
      {strings.map((d) => (
        <path key={d} d={d} fill="none" stroke="var(--bp-ink-soft)" strokeWidth="1.4" />
      ))}
      <g className="bp-lift-sm">
        {flags.map((flag) => (
          <polygon key={flag.points} points={flag.points} fill={flag.fill} strokeLinejoin="round" />
        ))}
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ shapes */

/** A circle with half-round bumps — the badge and the pop-star. */
export function scallopPath(cx: number, cy: number, r: number, bumps: number): string {
  const pts = Array.from({ length: bumps }, (_, i) => {
    const a = (i / bumps) * Math.PI * 2 - Math.PI / 2;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
  const chord = 2 * r * Math.sin(Math.PI / bumps);
  const rr = (chord / 2) * 1.04;
  return (
    `M${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}` +
    pts.map((_, i) => {
      const [x, y] = pts[(i + 1) % bumps];
      return `A${rr.toFixed(2)} ${rr.toFixed(2)} 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)}`;
    }).join("") +
    "Z"
  );
}

/** Cloud bumps where a sky band meets the paper page (top: bumps hang down; bottom: bumps rise). */
export function CloudEdge({ side }: { side: "top" | "bottom" }) {
  return (
    <div className={`bp-edge bp-edge-${side}`} aria-hidden="true">
      <div className="bp-edge-shape" />
    </div>
  );
}

/* ------------------------------------------------------------------ numeral */

/** The age as a paper cut-out: c1 letters, a round white paper border (text-shadow ring), a foam-tape shadow. */
export function PaperNumeral({ value, className = "", style }: { value: string; className?: string; style?: CSSProperties }) {
  return (
    <span className={`bp-numeral ${className}`} style={style} aria-hidden="true">
      {value}
    </span>
  );
}

/* ------------------------------------------------------------------ photos */

/** A photograph mounted scrapbook-style on candy card with paper photo corners. */
export function PhotoMount({
  src,
  alt,
  mat,
  tilt = 0,
  ratio = "4 / 5",
  eager = false,
  className = "",
}: {
  src: string;
  alt: string;
  mat: Paper;
  tilt?: number;
  ratio?: string;
  eager?: boolean;
  className?: string;
}) {
  return (
    <figure className={`bp-mount ${className}`} style={{ "--tilt": `${tilt}deg`, "--mat": paperFill(mat) } as CSSProperties}>
      <div className="bp-mount-photo" style={{ aspectRatio: ratio }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" draggable={false} />
        <span className="bp-corner bp-corner-tl" />
        <span className="bp-corner bp-corner-tr" />
        <span className="bp-corner bp-corner-bl" />
        <span className="bp-corner bp-corner-br" />
      </div>
    </figure>
  );
}

/* ------------------------------------------------------------------ cake */

/** The closing cake: two tiers, dripping icing, seeded sprinkles, a paper topper with the age. */
export function Cake({ milestone, seed, className = "" }: { milestone?: string; seed: number; className?: string }) {
  const r = seeded(seed);
  const sprinkleColours = ["var(--bp-c1)", "var(--bp-c3)", "var(--bp-c2)"];
  const sprinkles = Array.from({ length: 22 }, (_, i) => {
    const top = i < 8;
    const x = top ? 78 + r() * 84 : 44 + r() * 152;
    const y = top ? 96 + r() * 18 : 148 + r() * 26;
    return { x, y, a: Math.round(r() * 180), fill: sprinkleColours[i % 3], key: i };
  });
  const drips = (x0: number, x1: number, y: number, n: number) => {
    const step = (x1 - x0) / n;
    let d = `M${x0} ${y - 8}H${x1}V${y}`;
    for (let i = n; i > 0; i--) {
      const xa = x0 + i * step;
      const depth = 6 + ((i * 7) % 5) * 2.4;
      d += `Q${xa - step / 2} ${y + depth * 2} ${xa - step} ${y}`;
    }
    return `${d}Z`;
  };
  const candles = milestone ? [88, 152] : [94, 120, 146];
  return (
    <svg viewBox="0 0 240 214" className={`bp-lift ${className}`} aria-hidden="true" focusable="false">
      <ellipse cx="120" cy="200" rx="108" ry="11" fill="var(--bp-paper)" />
      <rect x="34" y="132" width="172" height="66" rx="10" fill="var(--bp-tint1)" />
      <path d={drips(34, 206, 140, 8)} fill="var(--bp-paper)" />
      <rect x="66" y="84" width="108" height="52" rx="9" fill="var(--bp-c1)" />
      <path d={drips(66, 174, 92, 5)} fill="var(--bp-paper)" />
      {sprinkles.map((s) => (
        <rect key={s.key} x={s.x} y={s.y} width="7" height="2.6" rx="1.3" fill={s.fill} transform={`rotate(${s.a} ${s.x + 3.5} ${s.y + 1.3})`} />
      ))}
      {candles.map((x) => (
        <g key={x}>
          <rect x={x - 3.5} y="56" width="7" height="30" rx="2" fill="var(--bp-paper)" />
          <rect x={x - 3.5} y="62" width="7" height="4" fill="var(--bp-c3)" />
          <rect x={x - 3.5} y="72" width="7" height="4" fill="var(--bp-c3)" />
          <path d={`M${x} 34C${x + 7} 44 ${x + 6} 54 ${x} 54C${x - 6} 54 ${x - 7} 44 ${x} 34Z`} fill="var(--bp-c2)" />
          <path d={`M${x} 42C${x + 3} 47 ${x + 3} 51 ${x} 51C${x - 3} 51 ${x - 3} 47 ${x} 42Z`} fill="var(--bp-c1)" />
        </g>
      ))}
      {milestone ? (
        <g>
          <rect x="118.5" y="40" width="3" height="46" fill="var(--bp-ink-soft)" />
          <text
            x="120"
            y="58"
            textAnchor="middle"
            className="bp-cake-topper"
            fontSize={milestone.length > 2 ? 30 : 46}
            stroke="var(--bp-paper)"
            strokeWidth="9"
            strokeLinejoin="round"
            paintOrder="stroke"
            fill="var(--bp-c1)"
          >
            {milestone}
          </text>
        </g>
      ) : null}
    </svg>
  );
}

/* ------------------------------------------------------------------ small pieces */

/** The pop-star flash — a white burst behind the confetti, there for one frame-ish. */
export function PopStar({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="-50 -50 100 100" className={className} aria-hidden="true" focusable="false">
      <path
        d="M0-48L9-22 34-34 24-9 48 0 24 9 34 34 9 22 0 48-9 22-34 34-24 9-48 0-24-9-34-34-9-22Z"
        fill="var(--bp-paper)"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Small icon set for buttons (stroke icons, currentColor). */
export function Icon({ name }: { name: "pin" | "calendar" | "phone" | "chat" | "check" }) {
  const paths: Record<string, ReactNode> = {
    pin: <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />,
    calendar: <path d="M5 6.5h14a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7.5a1 1 0 0 1 1-1ZM4 10.5h16M8.5 4v4M15.5 4v4" />,
    phone: <path d="M6.6 3.5h2.6l1.4 4-2 1.4a10.5 10.5 0 0 0 6.5 6.5l1.4-2 4 1.4v2.6a1.8 1.8 0 0 1-1.9 1.8C11.4 18.7 5.3 12.6 4.8 5.4a1.8 1.8 0 0 1 1.8-1.9Z" />,
    chat: <path d="M4.5 19.5l1.2-3.6A7.5 7.5 0 1 1 8.4 18.6l-3.9.9Z" />,
    check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  };
  return (
    <svg viewBox="0 0 24 24" className="h-[1.15em] w-[1.15em] shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {paths[name]}
    </svg>
  );
}
