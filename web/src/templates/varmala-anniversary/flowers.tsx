import type { CSSProperties } from "react";
import type { Flower, GarlandLayout } from "./garland";

/**
 * The flowers, drawn once and strung many times. Each is a small group in
 * <defs>; a garland is a few dozen <use>s of them, so a loop of fifty flowers
 * costs fifty lines of markup. Colours come from palette variables through
 * classes (vm-md, vm-rl…) in varmala.css.
 *
 * - Genda (marigold): a ruffled ball — a scalloped rim, then two rings of
 *   florets getting lighter towards the centre.
 * - Gulab (rose): a cup of outer petals round a tight spiral.
 * - Rajnigandha: five white tubular buds radiating from a green calyx,
 *   edged so they still read on a pale ground.
 * - Leaf: a narrow almond with a midrib.
 */

const ID = { m: "vm-f-genda", r: "vm-f-gulab", b: "vm-f-rajni", l: "vm-f-leaf" } as const;

const ring = (n: number, radius: number, r: number, phase = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = phase + (i / n) * Math.PI * 2;
    return { cx: +(Math.cos(a) * radius).toFixed(2), cy: +(Math.sin(a) * radius).toFixed(2), r };
  });

const GENDA_RIM = ring(13, 6.6, 2.75);
const GENDA_MID = ring(10, 4.5, 2.55, 0.3);
const GENDA_IN = ring(7, 2.3, 2.05, 0.9);
const GULAB_PETALS = ring(5, 4.6, 3.7, 0.4);
const RAJNI = [0, 72, 144, 216, 288];

export function FlowerDefs() {
  return (
    <svg className="vm-defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <g id={ID.m}>
          <circle r="8.4" className="vm-md" />
          {GENDA_RIM.map((c, i) => (
            <circle key={`r${i}`} {...c} className="vm-md" />
          ))}
          {GENDA_MID.map((c, i) => (
            <circle key={`m${i}`} {...c} className="vm-mm" />
          ))}
          {GENDA_IN.map((c, i) => (
            <circle key={`i${i}`} {...c} className="vm-ml" />
          ))}
          <circle r="1.25" className="vm-mm" />
        </g>
        <g id={ID.r}>
          <circle r="8" className="vm-rd" />
          {GULAB_PETALS.map((c, i) => (
            <circle key={i} {...c} className="vm-rm" />
          ))}
          <circle r="3.9" className="vm-rd" />
          <path d="M0.2,-0.4 C1.6,-0.6 1.8,1.4 0.2,1.6 C-1.8,1.8 -2.4,-0.9 -0.6,-2.2 C1.6,-3.6 4.2,-1.6 3.6,1.4" className="vm-rl-s" />
          <path d="M-6.6,2.6 Q-3.8,6.6 1,6.4 M5.8,-3.2 Q4,-6.8 -0.6,-6.6" className="vm-rl-s vm-soft" />
        </g>
        <g id={ID.b}>
          {RAJNI.map((deg) => (
            <ellipse key={deg} cx="0" cy="-4.3" rx="2.35" ry="4.5" transform={`rotate(${deg})`} className="vm-bud" />
          ))}
          <circle r="1.9" className="vm-bt" />
        </g>
        <g id={ID.l}>
          <path d="M0,0 C5,-5 12,-4.6 17,0 C12,4.6 5,5 0,0Z" className="vm-lf" />
          <path d="M1,0 L15,0" className="vm-lr-s" />
        </g>
      </defs>
    </svg>
  );
}

function Use({ f }: { f: Flower }) {
  return <use href={`#${ID[f.kind]}`} transform={`translate(${f.x.toFixed(2)} ${f.y.toFixed(2)}) rotate(${f.rotate.toFixed(1)}) scale(${f.scale.toFixed(3)})`} />;
}

/** One varmala, as laid out by garland.ts. Decorative: the name it frames is the real content. */
export function GarlandArt({ layout, className, style }: { layout: GarlandLayout; className?: string; style?: CSSProperties }) {
  const { shape, back, front, tassel } = layout;
  return (
    <svg viewBox={`0 0 ${shape.w} ${shape.h}`} className={className} style={style} aria-hidden="true" focusable="false">
      <g className="vm-back">
        {back.map((f, i) => (
          <Use key={i} f={f} />
        ))}
      </g>
      <g className="vm-strings">
        {tassel.strings.map((s, i) => (
          <line key={i} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} />
        ))}
      </g>
      {tassel.strings.map((s, i) => (
        <g key={i}>
          {s.beads.map((b, k) => (
            <Use key={k} f={b} />
          ))}
          <circle cx={s.x2} cy={s.y2} r="2.3" className="vm-bead" />
        </g>
      ))}
      <g>
        {front.map((f, i) => (
          <Use key={i} f={f} />
        ))}
      </g>
      <Use f={tassel.knot} />
    </svg>
  );
}

/**
 * A ladi: a short string of the same flowers hanging in a shallow curve — the
 * page's only divider, so the flowers stay the one ornament.
 */
export function Ladi({ stringing, count = 9, className }: { stringing: string; count?: number; className?: string }) {
  const kinds = Array.from(stringing).filter((ch) => ch === "m" || ch === "r" || ch === "b");
  const order = kinds.length ? kinds : ["m"];
  const w = count * 11 + 10;
  const flowers: Flower[] = Array.from({ length: count }, (_, i) => {
    const p = i / (count - 1);
    // The middle flower is the accent, the rest are the garland's main flower.
    const main = order[0] as Flower["kind"];
    const accent = (order.find((k) => k !== main) ?? main) as Flower["kind"];
    const kind = i === Math.floor(count / 2) ? accent : main;
    return { kind, x: 5 + 5.5 + i * 11, y: 8 + Math.sin(p * Math.PI) * 6, rotate: kind === "b" ? 90 + (p - 0.5) * 50 : i * 47, scale: i === Math.floor(count / 2) ? 0.92 : 0.7 };
  });
  return (
    <svg viewBox={`0 0 ${w} 26`} className={`vm-ladi ${className ?? ""}`} aria-hidden="true" focusable="false">
      {flowers.map((f, i) => (
        <Use key={i} f={f} />
      ))}
    </svg>
  );
}
