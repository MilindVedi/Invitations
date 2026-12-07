/**
 * A damped spring as a CSS easing. linear() takes a list of progress values
 * sampled over the duration; a spring's progress can pass 1 and come back,
 * which is exactly the overshoot and swing. The result is a plain CSS
 * transition: interruptible, on the compositor, identical on server and client.
 */
export interface Spring {
  stiffness: number;
  damping: number;
  mass: number;
}

export function springEasing({ stiffness, damping, mass }: Spring, samples = 64): { easing: string; ms: number } {
  const w0 = Math.sqrt(stiffness / mass);
  const zeta = damping / (2 * Math.sqrt(stiffness * mass));
  const progress = (t: number) => {
    if (zeta < 1) {
      const wd = w0 * Math.sqrt(1 - zeta * zeta);
      return 1 - Math.exp(-zeta * w0 * t) * (Math.cos(wd * t) + ((zeta * w0) / wd) * Math.sin(wd * t));
    }
    return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
  };
  // Settled when the envelope is under 0.4% of the move.
  const seconds = Math.min(4, Math.log(1 / 0.004) / (zeta * w0));
  const points = Array.from({ length: samples + 1 }, (_, i) => {
    const value = i === samples ? 1 : progress((i / samples) * seconds);
    return Number(value.toFixed(4));
  });
  return { easing: `linear(${points.join(", ")})`, ms: Math.round(seconds * 1000) };
}
