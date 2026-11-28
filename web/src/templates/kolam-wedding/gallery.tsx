"use client";

import { useEffect, useRef, useState } from "react";
import { COPY } from "./config";

/**
 * A strip of photographs with native scroll-snap — a phone's own momentum is
 * better than any carousel. Pulli below mark where you are; two arrow buttons
 * step through. Nothing moves unless the guest moves it.
 */
export function Gallery({ photos, altPrefix }: { photos: string[]; altPrefix: string }) {
  const strip = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const count = photos.length;

  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const items = Array.from(el.children) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(items.indexOf(entry.target as HTMLElement));
      },
      { root: el, threshold: 0.6 },
    );
    items.forEach((item) => io.observe(item));
    return () => io.disconnect();
  }, [count]);

  const go = (index: number) => {
    const el = strip.current;
    const item = el?.children[Math.max(0, Math.min(count - 1, index))] as HTMLElement | undefined;
    if (el && item) el.scrollTo({ left: item.offsetLeft - (el.clientWidth - item.clientWidth) / 2, behavior: "smooth" });
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <div ref={strip} className="kl-strip" role="region" aria-roledescription="carousel" aria-label={COPY.galleryHeading} tabIndex={0}>
        {photos.map((src, i) => (
          <figure key={`${src}-${i}`} className="kl-strip-item">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`${altPrefix}, photograph ${i + 1} of ${count}`} loading="lazy" decoding="async" draggable={false} />
          </figure>
        ))}
      </div>
      {count > 1 ? (
        <div className="flex items-center gap-3">
          <button type="button" className="kl-btn kl-btn-round" onClick={() => go(active - 1)} disabled={active === 0} aria-label={COPY.galleryPrevious}>
            <Chevron flip />
          </button>
          <div className="flex items-center" aria-hidden="true">
            {photos.map((_, i) => (
              <span key={i} className="kl-pager" data-on={i === active ? "true" : "false"} />
            ))}
          </div>
          <button type="button" className="kl-btn kl-btn-round" onClick={() => go(active + 1)} disabled={active === count - 1} aria-label={COPY.galleryNext}>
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
      <path d="M5.5 2.5 L11 8 L5.5 13.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
