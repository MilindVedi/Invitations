"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/**
 * "user": guests who prefer reduced motion get fades, not movement — without
 * changing what is rendered, so server and client agree. The print's own
 * reduced-motion rules are in instant.css.
 */
export function MotionRoot({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
