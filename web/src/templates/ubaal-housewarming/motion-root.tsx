"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/**
 * "user": guests who prefer reduced motion get fades, not movement, without
 * changing what is rendered. The boil's own reduced-motion rules are in ubaal.css.
 */
export function MotionRoot({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
