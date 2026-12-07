import type { CSSProperties } from "react";
import type { Wood } from "./config";
import { growTrunk } from "./geometry";

/**
 * The cross-section. Rings are filled discs painted outermost first, each
 * stroked with its latewood line; while the hero grows, each one scales out
 * from the pith from under the ring before it (banyan.css), so the trunk
 * thickens a year at a time around the carving. No hooks: renders the same
 * on the server and in the editor's iframe.
 */
export function Trunk({ rings, seed, wood, initials, label }: { rings: number; seed: number; wood: Wood; initials: string[]; label: string }) {
  const trunk = growTrunk(rings, seed, wood);
  const pair = initials.length > 1;

  return (
    <svg className="by-trunk" viewBox={trunk.viewBox} role="img" aria-label={label}>
      <g className="by-bark-g">
        <path d={trunk.bark} fill={wood.bark} stroke={wood.barkEdge} strokeWidth={1.2} strokeLinejoin="round" />
        {trunk.barkMarks.map((m, i) => (
          <path key={i} d={m.d} stroke={wood.barkMark} strokeWidth={m.w} strokeLinecap="round" fill="none" />
        ))}
        <path d={trunk.cambium} fill="none" stroke={wood.cambium} strokeWidth={1.4} />
      </g>

      {trunk.rings.map((ring, i) => (
        <path
          key={i}
          className="by-ring"
          d={ring.d}
          fill={ring.fill}
          stroke={ring.stroke}
          strokeWidth={ring.strokeWidth}
          style={{ "--s0": ring.from, "--at": ring.at } as CSSProperties}
        />
      ))}

      <g className="by-checks">
        {trunk.checks.map((d, i) => (
          <path key={i} d={d} fill={wood.check} />
        ))}
      </g>

      <g className="by-heartwood">
        <path d={trunk.heart.d} fill={wood.heart} stroke={wood.late} strokeWidth={1} />
        {trunk.heart.lines.map((d, i) => (
          <path key={i} d={d} fill="none" stroke={wood.late} strokeWidth={0.6} opacity={0.45} />
        ))}
        <circle r={1.8} fill={wood.late} />
        <Carving initials={initials} pair={pair} wood={wood} />
      </g>
    </svg>
  );
}

/** A heart cut with a pocket knife, the initials inside it. Three layers: shadowed upper lip, lit lower lip, the cut floor. */
const HEART =
  "M0 35C-17 24-46 7-46-13C-46-31-27-40-13-34C-7-31-2-26 0-21C2-26 7-31 13-34C27-40 46-31 46-13C46 7 17 24 0 35Z";

function Carving({ initials, pair, wood }: { initials: string[]; pair: boolean; wood: Wood }) {
  const text = pair ? (
    <>
      {initials[0]}
      <tspan dx={2} className="by-carve-plus">
        +
      </tspan>
      <tspan dx={2}>{initials[1]}</tspan>
    </>
  ) : (
    initials[0] ?? ""
  );
  const textProps = { x: 0, y: pair ? 6 : 10, textAnchor: "middle" as const, className: `by-carve-text ${pair ? "" : "by-carve-single"}` };
  const layers = [
    { dy: -0.9, colour: wood.cutShade },
    { dy: 1.1, colour: wood.cutLit },
    { dy: 0, colour: wood.cut },
  ];

  return (
    <g aria-hidden="true">
      {layers.map((layer) => (
        <g key={layer.dy} transform={`translate(0 ${layer.dy})`}>
          <path d={HEART} fill="none" stroke={layer.colour} strokeWidth={layer.dy === 0 ? 2.6 : 2.2} strokeLinejoin="round" strokeLinecap="round" />
          <text {...textProps} fill={layer.colour}>
            {text}
          </text>
        </g>
      ))}
    </g>
  );
}
