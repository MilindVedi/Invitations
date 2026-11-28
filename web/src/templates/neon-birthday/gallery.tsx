"use client";

import { useRef, type CSSProperties } from "react";

/**
 * Snapshots: prints pegged to a string of warm fairy lights. Native sideways
 * scrolling with snap (momentum on phones beats any carousel); on a desktop
 * the two buttons move it a few prints at a time. Each print hangs at its own
 * small angle, seeded per site.
 */
export function NeonGallery({
  photos,
  tilts,
  alt,
  regionLabel,
  previousLabel,
  nextLabel,
}: {
  photos: string[];
  tilts: number[];
  alt: string;
  regionLabel: string;
  previousLabel: string;
  nextLabel: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const move = (direction: number) => {
    const el = track.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <div ref={track} className="nn-string" tabIndex={0} role="region" aria-label={regionLabel}>
      <ul className="nn-string-list">
        {photos.map((src, i) => (
          <li key={`${src}-${i}`} className="nn-string-item">
            <svg className="nn-wire" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 6 Q50 34 100 6" fill="none" stroke="#1a0a12" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
            </svg>
            <span className="nn-bulb" aria-hidden="true" />
            <span className="nn-peg" aria-hidden="true" />
            <figure className="nn-print nn-hang" style={{ "--tilt": `${tilts[i] ?? 0}deg` } as CSSProperties}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={`${alt} — photo ${i + 1} of ${photos.length}`} loading="lazy" decoding="async" draggable={false} />
            </figure>
          </li>
        ))}
        <li className="nn-string-end" aria-hidden="true">
          <span className="nn-bulb" />
        </li>
      </ul>
      </div>
      {photos.length > 2 ? (
        <div className="nn-string-nav">
          <button type="button" className="nn-btn nn-btn-round" onClick={() => move(-1)} aria-label={previousLabel}>
            <Chevron flip />
          </button>
          <button type="button" className="nn-btn nn-btn-round" onClick={() => move(1)} aria-label={nextLabel}>
            <Chevron />
          </button>
        </div>
      ) : null}
    </div>
  );
}

function Chevron({ flip = false }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden="true" style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <path d="M5.5 2.5 L11 8 L5.5 13.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
