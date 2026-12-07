import type { CSSProperties } from "react";
import type { Drawing } from "./drawing";

/**
 * Wax on rough paper, as an SVG filter: high-frequency noise knocks holes in
 * every stroke where the crayon skipped over the paper's tooth, and a slow
 * warp roughens the edges so no line is machine-straight. Used by the picture
 * and by every crayon mark on the page (underlines, circles, colouring-in).
 */
export function WaxFilter({ id }: { id: string }) {
  return (
    <svg width="0" height="0" className="cr-defs" aria-hidden="true" focusable="false">
      <defs>
        <filter id={id} x="-8%" y="-8%" width="116%" height="116%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.62" numOctaves="3" seed="7" result="tooth" />
          <feColorMatrix
            in="tooth"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.9 2.3"
            result="wax"
          />
          <feComposite in="SourceGraphic" in2="wax" operator="in" result="waxed" />
          <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="3" result="warp" />
          <feDisplacementMap in="waxed" in2="warp" scale="3.2" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}

const timing = (delay: number, dur: number) => ({ "--d": `${delay}ms`, "--t": `${dur}ms` }) as CSSProperties;

/**
 * The child's picture. Every stroke is a path with pathLength 1, so the CSS
 * can draw it with stroke-dashoffset whatever its real length; the book's
 * stage (data-cr-stage) decides whether strokes are hidden, drawing or done.
 */
export function CrayonPicture({ drawing, filterId, label }: { drawing: Drawing; filterId: string; label: string }) {
  return (
    <svg className="cr-picture" viewBox={`0 0 ${drawing.width} ${drawing.height}`} role="img" aria-label={label}>
      <g filter={`url(#${filterId})`}>
        {drawing.strokes.map((s, i) => (
          <path
            key={i}
            d={s.d}
            pathLength={1}
            transform={s.transform}
            className={s.fill ? "cr-s cr-s-fill" : "cr-s"}
            stroke={s.color}
            strokeWidth={s.width}
            style={timing(s.delay, s.dur)}
          />
        ))}
        {drawing.letters.map((l, i) => (
          <text
            key={`t${i}`}
            x={l.x}
            y={l.y}
            fontSize={l.size}
            fill={l.color}
            textAnchor="middle"
            transform={`rotate(${l.rotate} ${l.x} ${l.y})`}
            className="cr-hand-letter"
            style={timing(l.delay, 300)}
          >
            {l.char}
          </text>
        ))}
      </g>
    </svg>
  );
}
