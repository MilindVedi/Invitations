"use client";

import type { CSSProperties } from "react";

/**
 * Pushp varsha — the shower of petals that greets a couple. A burst of rose
 * petals and gold-leaf flecks falls once when the invitation opens; a sparse
 * drift continues behind the page. Pure CSS animation of transforms (royal.css),
 * so it stays smooth while the page is busy; hidden for reduced motion.
 */

interface Petal {
  key: string;
  kind: "petal" | "leaf";
  style: CSSProperties;
}

/** A small deterministic PRNG, so the arrangement is fixed (and render stays pure). */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makePetals(count: number, seed: number, burst: boolean): Petal[] {
  const r = seeded(seed);
  return Array.from({ length: count }, (_, i) => {
    const x0 = r() * 100;
    const drift = (r() - 0.5) * (burst ? 26 : 34);
    const leaf = r() < 0.28;
    const style = {
      "--x0": `${x0}vw`,
      "--x1": `${x0 + drift}vw`,
      "--r0": `${Math.round(r() * 360)}deg`,
      "--r1": `${Math.round(r() * 360 + (r() < 0.5 ? -240 : 240))}deg`,
      "--size": `${Math.round((leaf ? 0.55 : 1) * (burst ? 15 + r() * 13 : 12 + r() * 9))}px`,
      "--dur": `${(burst ? 3.4 + r() * 2.8 : 17 + r() * 13).toFixed(2)}s`,
      "--delay": `${(burst ? r() * 1.2 : -r() * 30).toFixed(2)}s`,
      "--sway": `${(1.4 + r() * 1.8).toFixed(2)}s`,
      "--amp": `${Math.round(8 + r() * 26)}px`,
      "--iter": burst ? "1" : "infinite",
      opacity: burst ? 0.95 : Number((0.45 + r() * 0.25).toFixed(2)),
    } as CSSProperties;
    return { key: `${burst ? "b" : "d"}${i}`, kind: leaf ? "leaf" : "petal", style };
  });
}

const BURST = makePetals(28, 11, true);
const DRIFT = makePetals(8, 97, false);

function Shape({ kind }: { kind: Petal["kind"] }) {
  if (kind === "leaf") {
    return (
      <svg viewBox="0 0 10 10" className="block h-full w-full">
        <path d="M5 0 L10 5 L5 10 L0 5 Z" fill="var(--rv-zari)" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 28" className="block h-full w-full">
      <path d="M10 0 C16 4 20 12 18 20 C16 26 10 28 6 26 C1 22 0 14 3 8 C5 4 7 1 10 0 Z" fill="url(#rv-petal-fill)" />
      <path d="M10 3 C8 10 8 18 7 24" fill="none" stroke="var(--rv-wax-deep)" strokeOpacity="0.25" strokeWidth="0.6" />
    </svg>
  );
}

export function Petals({ burst }: { burst: boolean }) {
  return (
    <div className="rv-petals" aria-hidden="true">
      <svg width="0" height="0" className="absolute">
        <defs>
          <linearGradient id="rv-petal-fill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--rv-garnet-lit)" />
            <stop offset="1" stopColor="var(--rv-garnet)" />
          </linearGradient>
        </defs>
      </svg>
      {burst
        ? BURST.map((p) => (
            <span key={p.key} className="rv-petal" style={p.style}>
              <span className="rv-petal-sway">
                <Shape kind={p.kind} />
              </span>
            </span>
          ))
        : null}
      {DRIFT.map((p) => (
        <span key={p.key} className="rv-petal" style={p.style}>
          <span className="rv-petal-sway">
            <Shape kind={p.kind} />
          </span>
        </span>
      ))}
    </div>
  );
}
