"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/** "user": people who prefer reduced motion get fades, not movement — without changing the markup. */
export function KolamMotion({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
