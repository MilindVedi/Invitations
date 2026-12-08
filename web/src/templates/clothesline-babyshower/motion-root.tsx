"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/**
 * "user": guests who prefer reduced motion see the clothes fade onto the line
 * instead of dropping and swaying — without changing what is rendered, so
 * server and client agree. The CSS breeze has its own rule in clothesline.css.
 */
export function MotionRoot({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
