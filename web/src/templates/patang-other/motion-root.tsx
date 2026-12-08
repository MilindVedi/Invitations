"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/**
 * "user": guests who prefer reduced motion get fades, not movement — without
 * changing what is rendered, so server and client agree. The kite's own
 * reduced-motion handling is in patang.css and sky.tsx (it fades, never flies).
 */
export function MotionRoot({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
