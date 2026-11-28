"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/**
 * "user": people who prefer reduced motion get fades instead of movement,
 * without the rendered markup changing (server and client agree).
 */
export function MotionShell({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
