"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/**
 * "user": for guests who prefer reduced motion, Motion skips movement but keeps
 * fades — without changing what is rendered, so server and client agree. The
 * counter and the hero's reveal have their own reduced-motion rules in
 * milestone.css.
 */
export function MotionRoot({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
