import type { CSSProperties } from "react";
import { seeded } from "../kit/random";

/**
 * Paper confetti from a pop. Every piece is a span animated by one CSS keyframe
 * (balloon.css, bp-confetti) on transform/opacity only — compositor-smooth
 * while the page is busy. Seeded per site and per balloon, so a pop always
 * bursts the same way and render stays pure. Hidden for reduced motion.
 */

const COLOURS = ["var(--bp-c1)", "var(--bp-c2)", "var(--bp-c3)", "var(--bp-paper)", "var(--bp-c1-deep)"];
const SHAPES = ["strip", "dot", "tri", "strip"] as const;

export function Burst({
  seed,
  count,
  /** Outward reach; any CSS length (px for a balloon, vw for the big one). */
  reach,
  unit,
  fall,
  className = "",
  style,
}: {
  seed: number;
  count: number;
  reach: number;
  unit: "px" | "vmax";
  fall: string;
  className?: string;
  style?: CSSProperties;
}) {
  const r = seeded(seed);
  const pieces = Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 + (r() - 0.5) * 0.9;
    const dist = reach * (0.45 + r() * 0.55);
    const shape = SHAPES[Math.floor(r() * SHAPES.length)];
    const size = 6 + r() * 7;
    return {
      key: i,
      shape,
      style: {
        "--dx": `${(Math.cos(angle) * dist).toFixed(2)}${unit}`,
        // Bursts lean upward a little: confetti leaves a pop like a fountain.
        "--dy": `${(Math.sin(angle) * dist * 0.85 - reach * 0.18).toFixed(2)}${unit}`,
        "--fall": fall,
        "--rot": `${Math.round((r() - 0.5) * 900)}deg`,
        "--dur": `${(1.1 + r() * 0.9).toFixed(2)}s`,
        "--delay": `${(r() * 0.08).toFixed(2)}s`,
        "--w": `${(shape === "strip" ? size * 0.55 : size).toFixed(1)}px`,
        "--h": `${(shape === "strip" ? size * 1.5 : size).toFixed(1)}px`,
        "--c": COLOURS[Math.floor(r() * COLOURS.length)],
      } as CSSProperties,
    };
  });
  return (
    <div className={`bp-burst ${className}`} style={style} aria-hidden="true">
      {pieces.map((p) => (
        <span key={p.key} className={`bp-confetti bp-confetti-${p.shape}`} style={p.style} />
      ))}
    </div>
  );
}
