"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/**
 * "user": for guests who prefer reduced motion, Motion skips movement but keeps
 * fades — without changing what is rendered, so server and client agree.
 * The knitting itself is CSS and has its own reduced-motion block in knit.css.
 */
export function MotionRoot({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
