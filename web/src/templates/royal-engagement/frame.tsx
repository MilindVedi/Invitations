import type { CSSProperties, ReactNode } from "react";
import { archMask, archPath, Finial } from "./ornaments";

/**
 * A photograph seen through a jharokha: the image is masked to a cusped arch,
 * framed by a zari hairline and a row of sequins, and crowned with a kalash.
 * Without a photo, `children` fill the window instead.
 */
export function JharokhaFrame({
  src,
  alt = "",
  width = 300,
  height = 400,
  lobes = 9,
  finial = true,
  kenBurns = false,
  eager = false,
  className = "",
  windowClassName = "",
  style,
  children,
}: {
  src?: string;
  alt?: string;
  width?: number;
  height?: number;
  lobes?: number;
  finial?: boolean;
  kenBurns?: boolean;
  eager?: boolean;
  className?: string;
  windowClassName?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  const mask = archMask(width, height, lobes);
  const outerTop = -15;

  return (
    <div className={`relative ${className}`} style={{ aspectRatio: `${width} / ${height}`, ...style }}>
      <div className={`rv-window ${windowClassName}`} style={{ WebkitMaskImage: mask, maskImage: mask }}>
        {src ? (
          // Owner photos come from storage at their own URLs (not next/image's optimiser).
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={alt}
            className={kenBurns ? "rv-kenburns" : undefined}
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            draggable={false}
          />
        ) : (
          children
        )}
      </div>
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        viewBox={`0 0 ${width} ${height}`}
        aria-hidden="true"
      >
        <path
          className="rv-draw"
          pathLength={1}
          d={archPath({ x: -7, y: -7, w: width + 14, h: height + 7, lobes })}
          fill="none"
          stroke="var(--rv-zari-deep)"
          strokeWidth="1.1"
        />
        <path
          d={archPath({ x: -14, y: outerTop, w: width + 28, h: height - outerTop })}
          fill="none"
          stroke="var(--rv-zari)"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeDasharray="0 6"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {finial ? (
        <Finial
          className="pointer-events-none absolute left-1/2 w-7 -translate-x-1/2"
          // Stands on the outer arch's apex, which is 15 units above the window.
          style={{ top: `calc(${(outerTop / height) * 100}% - 1.95rem)` }}
        />
      ) : null}
    </div>
  );
}
