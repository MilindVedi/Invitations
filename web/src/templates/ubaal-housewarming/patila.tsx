import type { CSSProperties } from "react";

/**
 * The patila on the stove, seen side-on — one SVG, drawn in viewBox units
 * (400 × 360). Base styles in ubaal.css are the settled state (milk crowned
 * over the rim, runs down the sides, flame turned low); the hero's stage
 * rules hide and then animate each piece. Everything that moves is moved
 * with transform or opacity only: the milk crown rises from behind the pot's
 * body, the foam over the rim unfolds, and each run of milk slides down
 * inside a clip shaped like the pot.
 *
 * `id` keeps gradient and clip ids unique when the pot appears twice.
 */

/**
 * A squat patila, about 1.5 : 1 — a short neck under a thin rolled lip, a
 * rounded belly, a flat base on the burner.
 */
const BODY =
  "M106 146 L294 146 C294 156 296 162 302 170 C322 192 330 232 318 266 C308 292 286 300 262 300 L138 300 C114 300 92 292 82 266 C70 232 78 192 98 170 C104 162 106 156 106 146 Z";

/** Half the pot's width at height y: the neck, out over the belly, in to the base. */
function halfWidth(y: number): number {
  if (y <= 150) return 94;
  if (y <= 228) return 94 + 30 * Math.sin(((y - 150) / 78) * (Math.PI / 2));
  return 124 - 44 * (1 - Math.cos(((Math.min(y, 300) - 228) / 72) * (Math.PI / 2)));
}

/** Runs of milk down the side: centre x, width, length below the rim. */
const DRIPS = [
  { x: 122, w: 12, len: 40 },
  { x: 150, w: 10, len: 84 },
  { x: 180, w: 15, len: 26 },
  { x: 213, w: 12, len: 104 },
  { x: 245, w: 9, len: 56 },
  { x: 274, w: 13, len: 70 },
];
/** The order the runs break over the rim — not left to right. */
const DRIP_ORDER = [2, 0, 4, 1, 5, 3];

/** Foam bubbles that make up the crown above the rim. */
const CROWN = [
  { cx: 124, cy: 141, r: 12 },
  { cx: 140, cy: 129, r: 20 },
  { cx: 170, cy: 117, r: 26 },
  { cx: 204, cy: 111, r: 29 },
  { cx: 238, cy: 117, r: 25 },
  { cx: 264, cy: 129, r: 19 },
  { cx: 278, cy: 141, r: 11 },
];

/** The foam that has come over the lip and hangs off it. */
const OVER = [
  { cx: 97, cy: 146, r: 6 },
  { cx: 114, cy: 149, r: 8 },
  { cx: 133, cy: 148, r: 7 },
  { cx: 152, cy: 150, r: 8 },
  { cx: 172, cy: 148, r: 7 },
  { cx: 192, cy: 150, r: 8 },
  { cx: 212, cy: 149, r: 7 },
  { cx: 232, cy: 150, r: 8 },
  { cx: 252, cy: 148, r: 7 },
  { cx: 272, cy: 150, r: 8 },
  { cx: 289, cy: 148, r: 7 },
  { cx: 303, cy: 146, r: 6 },
];

const FLAMES = [
  { x: 160, h: 17 },
  { x: 173, h: 22 },
  { x: 187, h: 19 },
  { x: 200, h: 24 },
  { x: 213, h: 19 },
  { x: 227, h: 22 },
  { x: 240, h: 17 },
];

function flame(x: number, h: number, w: number): string {
  const b = 318;
  return `M${x} ${b} C${x - w} ${b} ${x - w} ${b - h * 0.45} ${x - w * 0.45} ${b - h * 0.7} C${x - w * 0.2} ${b - h * 0.85} ${x} ${b - h * 0.92} ${x} ${b - h} C${x} ${b - h * 0.92} ${x + w * 0.2} ${b - h * 0.85} ${x + w * 0.45} ${b - h * 0.7} C${x + w} ${b - h * 0.45} ${x + w} ${b} ${x} ${b} Z`;
}

/**
 * A run of milk from the lip down the front of the pot. It keeps to one line
 * of the surface, so runs off-centre bow outward over the belly with the pot.
 */
function drip(x: number, w: number, len: number): string {
  const end = 151 + len;
  const at = (y: number, dx: number) => (200 + ((x + dx - 200) * halfWidth(y)) / 94).toFixed(1);
  const ys: number[] = [];
  for (let y = 136; y < end; y += 6) ys.push(y);
  ys.push(end);
  const left = ys.map((y) => `${at(y, -w / 2)} ${y.toFixed(1)}`);
  const right = [...ys].reverse().map((y) => `${at(y, w / 2)} ${y.toFixed(1)}`);
  const r = ((Number(at(end, w / 2)) - Number(at(end, -w / 2))) / 2).toFixed(1);
  return `M${left.join(" L")} A${r} ${r} 0 0 0 ${right.join(" L")} Z`;
}

function Foam({ circles, base }: { circles: { cx: number; cy: number; r: number }[]; base: { x: number; y: number; width: number; height: number; rx?: number } }) {
  return (
    <>
      <rect {...base} />
      {circles.map((c) => (
        <circle key={c.cx} cx={c.cx} cy={c.cy} r={c.r} />
      ))}
    </>
  );
}

export function Patila({ id, steam = false, className = "" }: { id: string; steam?: boolean; className?: string }) {
  // Narrower than the body, so nothing pokes out at the sides while the milk is still inside.
  const crownBase = { x: 112, y: 137, width: 176, height: 40 };
  const overBase = { x: 92, y: 136, width: 216, height: 11, rx: 5.5 };
  return (
    <svg className={`ub-patila ${className}`} viewBox="0 0 400 360" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-body`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" className="ub-s-deep" />
          <stop offset="0.1" className="ub-s-metal" />
          <stop offset="0.26" className="ub-s-lit" />
          <stop offset="0.4" className="ub-s-metal" />
          <stop offset="0.78" className="ub-s-metal" />
          <stop offset="1" className="ub-s-deep" />
        </linearGradient>
        <linearGradient id={`${id}-rim`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" className="ub-s-lit" />
          <stop offset="0.55" className="ub-s-metal" />
          <stop offset="1" className="ub-s-deep" />
        </linearGradient>
        <clipPath id={`${id}-body-clip`}>
          <path d={BODY} />
        </clipPath>
        <clipPath id={`${id}-drip-clip`}>
          <path d={BODY} />
          <rect x="88" y="134" width="224" height="16" />
        </clipPath>
      </defs>

      {/* The stove: pan supports, burner, the low steel body and its knob. */}
      <rect className="ub-stove" x="134" y="298" width="9" height="22" rx="2" />
      <rect className="ub-stove" x="257" y="298" width="9" height="22" rx="2" />
      <rect className="ub-burner" x="148" y="316" width="104" height="10" rx="3" />
      <rect className="ub-stove" x="92" y="324" width="216" height="36" rx="7" />
      <rect className="ub-stove-face" x="100" y="332" width="200" height="20" rx="4" />
      <circle className="ub-knob" cx="280" cy="342" r="6.5" />
      <rect className="ub-knob-mark" x="279" y="336.5" width="2" height="5" rx="1" />

      {/* The flame: drawn lit, scaled down to nothing while the stove is cold. */}
      <g className="ub-flames">
        {FLAMES.map((f, i) => (
          <g key={f.x} className="ub-flame" style={{ "--i": i } as CSSProperties}>
            <path className="ub-flame-out" d={flame(f.x, f.h, 6.5)} />
            <path className="ub-flame-in" d={flame(f.x, f.h * 0.55, 4)} />
          </g>
        ))}
      </g>

      {steam ? (
        <g className="ub-steam-wrap">
          <path className="ub-steam" style={{ "--i": 0 } as CSSProperties} d="M168 70 c-12 -14 10 -22 0 -38 s10 -22 0 -34" />
          <path className="ub-steam" style={{ "--i": 1 } as CSSProperties} d="M206 62 c-12 -14 10 -24 0 -40 s10 -22 0 -36" />
          <path className="ub-steam" style={{ "--i": 2 } as CSSProperties} d="M242 72 c-12 -14 10 -22 0 -36 s10 -22 0 -32" />
        </g>
      ) : null}

      {/* The milk rising: behind the pot's body, so it shows only above the rim. */}
      <g className="ub-crown ub-anim">
        <g className="ub-milk-shade" transform="translate(2 3)">
          <Foam circles={CROWN} base={crownBase} />
        </g>
        <g className="ub-milk">
          <Foam circles={CROWN} base={crownBase} />
        </g>
        <g className="ub-foam">
          <circle cx="156" cy="121" r="4" />
          <circle cx="196" cy="101" r="3" />
          <circle cx="222" cy="113" r="5" />
          <circle cx="250" cy="125" r="3" />
          <circle cx="182" cy="129" r="2.5" />
        </g>
      </g>

      {/* The pot. */}
      <path d={BODY} fill={`url(#${id}-body)`} />
      <g clipPath={`url(#${id}-body-clip)`}>
        <ellipse className="ub-reflect ub-anim" cx="200" cy="306" rx="110" ry="26" />
        {/* Shadow under the lip: the short neck. */}
        <rect className="ub-neck" x="70" y="146" width="260" height="12" />
        <rect className="ub-lathe-line" x="70" y="196" width="260" height="1.2" />
        <rect className="ub-lathe-line" x="70" y="201" width="260" height="1.2" />
        <rect className="ub-lathe-line" x="70" y="256" width="260" height="1.2" />
      </g>
      {/* The thin rolled-out lip. */}
      <rect x="94" y="139" width="212" height="8" rx="4" fill={`url(#${id}-rim)`} />

      {/* Over the rim and down the sides. */}
      <g clipPath={`url(#${id}-drip-clip)`}>
        {DRIPS.map((d, i) => (
          <g key={d.x} className="ub-drip ub-anim" style={{ "--k": DRIP_ORDER[i], "--from": `${-(d.len + 18 + d.w)}px`, "--dur": `${520 + d.len * 7}ms` } as CSSProperties}>
            <path className="ub-milk-shade" d={drip(d.x + 1.5, d.w, d.len)} />
            <path className="ub-milk" d={drip(d.x, d.w, d.len)} />
          </g>
        ))}
      </g>
      <g className="ub-over ub-anim">
        <g className="ub-milk-shade" transform="translate(1 2)">
          <Foam circles={OVER} base={overBase} />
        </g>
        <g className="ub-milk">
          <Foam circles={OVER} base={overBase} />
        </g>
      </g>
    </svg>
  );
}
