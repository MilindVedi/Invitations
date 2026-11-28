/**
 * The handful of rules every Mehendi motif is built from. Angles are degrees
 * clockwise from 12 o'clock; the mandala's centre is (0, 0).
 */

export type P = [number, number];

export const f = (n: number) => Math.round(n * 100) / 100;

/** A point in a motif's own frame — x across, y outward from the centre — turned to angle `a`. */
export function loc(a: number, x: number, y: number): P {
  const t = (a * Math.PI) / 180;
  const vy = -y;
  return [f(x * Math.cos(t) - vy * Math.sin(t)), f(x * Math.sin(t) + vy * Math.cos(t))];
}

/** The point at radius r and angle a. */
export const pol = (r: number, a: number): P => loc(a, 0, r);

export const pt = (p: P) => `${p[0]} ${p[1]}`;

/** A full circle as a path, starting at 12 o'clock and running clockwise (so a cone can pipe it). */
export function circlePath(r: number): string {
  return `M0 ${-r}A${r} ${r} 0 1 1 0 ${r}A${r} ${r} 0 1 1 0 ${-r}`;
}

/** A spiral curl — the little flourish henna artists tuck into petals. */
export function curlPath(center: P, from: number, turns: number, r0: number, r1: number, dir: 1 | -1): string {
  const steps = 30;
  let d = "";
  for (let k = 0; k <= steps; k++) {
    const t = k / steps;
    const angle = from + dir * t * turns * Math.PI * 2;
    const r = r0 + (r1 - r0) * t;
    const p: P = [f(center[0] + r * Math.cos(angle)), f(center[1] + r * Math.sin(angle))];
    d += `${k ? "L" : "M"}${pt(p)}`;
  }
  return d;
}

/** Wraps an SVG string as a CSS url() for backgrounds and masks. */
export function svgUrl(svg: string): string {
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
