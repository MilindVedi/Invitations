"use client";

import { useState, type CSSProperties } from "react";
import type { Tile } from "./model";
import { Tape } from "./ornaments";

/**
 * Snapshots dropped on the page. Tapping one picks it up — it straightens,
 * lifts a little towards you and its shadow grows (instant.css, transform and
 * opacity only). Tap it again, or another one, to put it down.
 */
export function Gallery({ tiles, names, hint }: { tiles: Tile[]; names: string; hint: string }) {
  const [lifted, setLifted] = useState<number | null>(null);
  const count = tiles.length;

  return (
    <>
      <p className="in-hand mt-3 text-[1.15rem] text-(--in-ink-soft)">{hint}</p>
      <ul className="in-gallery mt-9">
        {tiles.map((tile, i) => (
          <li key={`${tile.src}-${i}`} className="in-gallery-item" style={{ "--tilt": `${tile.tilt}deg` } as CSSProperties}>
            <button
              type="button"
              className="in-lift"
              aria-pressed={lifted === i}
              data-lifted={lifted === i ? "true" : undefined}
              onClick={() => setLifted((current) => (current === i ? null : i))}
            >
              <span className="in-snap in-snap-small">
                <Tape tape={tile.tape} />
                <span className="in-snap-img">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={tile.src} alt={`Photo ${i + 1} of ${count}, ${names}`} loading="lazy" decoding="async" />
                </span>
                <span className="in-snap-foot" aria-hidden="true" />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
