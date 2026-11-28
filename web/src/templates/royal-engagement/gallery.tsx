"use client";

import { AnimatePresence, motion, useInView, useReducedMotion, type PanInfo } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { EASE_OUT } from "./config";
import { JharokhaFrame } from "./frame";

const AUTO_ADVANCE_MS = 5200;

/**
 * "Moments": one palace window, swiped through. A flick is enough — velocity,
 * not just distance, decides. Photos crossfade with a little blur (so the two
 * never read as two objects) and drift slowly inside the window. Auto-advance
 * runs only while the window is on screen and nobody is touching it.
 */
export function Gallery({ photos, previousLabel, nextLabel }: { photos: string[]; previousLabel: string; nextLabel: string }) {
  const [[index, direction], setPosition] = useState<[number, number]>([0, 0]);
  const [touched, setTouched] = useState(false);
  const reduce = useReducedMotion() ?? false;
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-25% 0px -25% 0px" });
  const count = photos.length;

  const go = useCallback(
    (step: number) => setPosition(([current]) => [(current + step + count) % count, step]),
    [count],
  );

  useEffect(() => {
    if (!inView || touched || reduce || count < 2) return;
    const timer = window.setTimeout(() => go(1), AUTO_ADVANCE_MS);
    return () => window.clearTimeout(timer);
  }, [index, inView, touched, reduce, count, go]);

  function onDragEnd(_: unknown, info: PanInfo) {
    const flick = Math.abs(info.velocity.x) > 350;
    if (info.offset.x < -48 || (flick && info.velocity.x < 0)) go(1);
    else if (info.offset.x > 48 || (flick && info.velocity.x > 0)) go(-1);
  }

  return (
    <div ref={ref} className="flex flex-col items-center gap-8">
      <motion.div
        className="w-[min(78vw,21rem)] cursor-grab touch-pan-y active:cursor-grabbing"
        drag={count > 1 ? "x" : false}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.16}
        dragSnapToOrigin
        onDragStart={() => setTouched(true)}
        onDragEnd={onDragEnd}
        aria-roledescription="carousel"
        aria-label={`Photograph ${index + 1} of ${count}`}
      >
        <JharokhaFrame width={300} height={380} lobes={11} className="w-full">
          <AnimatePresence initial={false} custom={direction}>
            <motion.div
              key={index}
              className="absolute inset-0"
              custom={direction}
              variants={{
                enter: (d: number) => ({ opacity: 0, scale: 1.07, x: d * 28, filter: "blur(6px)" }),
                center: { opacity: 1, scale: 1, x: 0, filter: "blur(0px)" },
                exit: (d: number) => ({ opacity: 0, scale: 0.98, x: d * -28, filter: "blur(4px)" }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.85, ease: EASE_OUT }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photos[index]} alt="" draggable={false} className="rv-kenburns h-full w-full object-cover" />
            </motion.div>
          </AnimatePresence>
        </JharokhaFrame>
      </motion.div>

      {count > 1 ? (
        <div className="flex items-center gap-5">
          <button type="button" className="rv-btn h-11 w-11 !p-0" onClick={() => (setTouched(true), go(-1))} aria-label={previousLabel}>
            <Chevron direction="left" />
          </button>
          <div className="flex items-center gap-2.5">
            {photos.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => (setTouched(true), setPosition([i, i > index ? 1 : -1]))}
                aria-label={`Show photograph ${i + 1} of ${count}`}
                aria-current={i === index}
                className="grid h-6 w-4 place-items-center"
              >
                <span
                  className="block border border-rv-zari-deep transition-[transform,background-color] duration-300"
                  style={{
                    width: 7,
                    height: 7,
                    backgroundColor: i === index ? "var(--rv-garnet)" : "transparent",
                    transform: i === index ? "rotate(45deg) scale(1.35)" : "rotate(45deg)",
                  }}
                />
              </button>
            ))}
          </div>
          <button type="button" className="rv-btn h-11 w-11 !p-0" onClick={() => (setTouched(true), go(1))} aria-label={nextLabel}>
            <Chevron direction="right" />
          </button>
        </div>
      ) : null}
    </div>
  );
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden="true" style={direction === "left" ? { transform: "scaleX(-1)" } : undefined}>
      <path d="M5 2.5 L10.5 8 L5 13.5" fill="none" stroke="var(--rv-zari-deep)" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
