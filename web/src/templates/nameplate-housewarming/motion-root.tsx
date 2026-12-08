"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/**
 * "user": for guests who prefer reduced motion, Motion skips movement but keeps
 * fades — without changing what is rendered, so server and client agree.
 * The painting has its own reduced-motion handling in nameplate.css and plate.tsx.
 */
export function MotionRoot({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
