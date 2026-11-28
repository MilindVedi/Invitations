"use client";

import { motion, useInView, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { JharokhaFrame } from "./frame";
import { Rosette } from "./ornaments";

/**
 * The gold thread between two moments of the story. Its length follows the
 * scroll — the guest's own pace draws it — and a rosette is knotted on when it
 * arrives. Scroll-linked rather than time-based, so it never runs ahead.
 */
export function StoryThread() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 88%", "end 52%"] });
  const scaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const knot = useTransform(scrollYProgress, [0.82, 1], [0, 1]);
  const knotScale = useTransform(scrollYProgress, [0.82, 1], [0.6, 1]);

  return (
    <div ref={ref} className="relative mx-auto my-3 h-24 w-px" aria-hidden="true">
      <motion.span
        className="absolute inset-0 origin-top bg-rv-zari-deep/70"
        style={{ scaleY }}
      />
      <motion.span
        className="absolute -bottom-3 left-1/2 -translate-x-1/2"
        style={{ opacity: knot, scale: knotScale }}
      >
        <Rosette size={18} />
      </motion.span>
    </div>
  );
}

/** A story photograph whose shutters part when it scrolls into view — once. */
export function StoryPhoto({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const shown = useInView(ref, { once: true, margin: "0px 0px -18% 0px" });
  return (
    <div ref={ref} className="rv-reveal" data-shown={shown}>
      <JharokhaFrame src={src} alt={alt} width={300} height={360} lobes={9} finial={false} className="w-[min(64vw,17rem)]" windowClassName="rv-reveal-window" />
    </div>
  );
}
