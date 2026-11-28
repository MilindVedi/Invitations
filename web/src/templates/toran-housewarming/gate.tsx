"use client";

import { MotionConfig, motion, useAnimate, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { COPY, EASE_DOOR, EASE_IN_OUT, EASE_OUT } from "./config";
import { Diya, DoorFrame, DoorLeafBack, DoorLeafFace, Interior, Kalash, Rangoli, Toran, ToranString } from "./ornaments";

/**
 * The front door. The home (the page) is rendered underneath from the start —
 * for link previews and no-JS readers — and is inert until the guest comes in.
 *
 *   tap → leaves swing inward (3D) → lamplight spills over the rangoli and the
 *   toran sways → the scene zooms through the doorway into the light → the
 *   light fades and the guest is inside.
 *
 * The stage is published as data-tr-stage; the toran sway, creak hint and diya
 * flicker are CSS keyed off it (toran.css).
 */

type Stage = "closed" | "opening" | "revealing" | "open";

const noopSubscribe = () => () => {};

function useOpenedBefore(key: string | null): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => {
      if (!key) return false;
      try {
        return sessionStorage.getItem(key) === "1";
      } catch {
        return false;
      }
    },
    () => false,
  );
}

export interface DoorGateProps {
  title: string;
  titleSize: "l" | "m" | "s";
  invocation?: string;
  subtitle?: string;
  /** sessionStorage key: once opened, a reload in the same session goes straight in. Null = always show. */
  rememberKey: string | null;
  skipIntro?: boolean;
  children: ReactNode;
}

export function DoorGate({ rememberKey, skipIntro, children, ...scene }: DoorGateProps) {
  const openedBefore = useOpenedBefore(rememberKey);
  const [stage, setStage] = useState<Stage>("closed");
  const current: Stage = (openedBefore || skipIntro) && stage === "closed" ? "open" : stage;

  useEffect(() => {
    if (current === "open") return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [current]);

  const onStage = useCallback(
    (next: Stage) => {
      if (next === "opening" && rememberKey) {
        try {
          sessionStorage.setItem(rememberKey, "1");
        } catch {
          // Private mode: the door simply shows again next time.
        }
      }
      setStage(next);
    },
    [rememberKey],
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="tr-shell" data-tr-stage={current}>
        <noscript>
          <style>{`.tr-gate{display:none!important}`}</style>
        </noscript>
        <div className="tr-page" inert={current === "closed" || current === "opening"}>
          {children}
        </div>
        {current !== "open" ? <Gate {...scene} stage={current} onStage={onStage} /> : null}
      </div>
    </MotionConfig>
  );
}

const titleClass = {
  l: "text-[clamp(2.3rem,10.5vw,3.6rem)]",
  m: "text-[clamp(1.95rem,8.4vw,3rem)]",
  s: "text-[clamp(1.55rem,6.4vw,2.4rem)]",
} as const;

function Gate({
  title,
  titleSize,
  invocation,
  subtitle,
  stage,
  onStage,
}: Omit<DoorGateProps, "rememberKey" | "skipIntro" | "children"> & { stage: Stage; onStage: (s: Stage) => void }) {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const reduce = useReducedMotion();

  const open = useCallback(async () => {
    if (stage === "opening") {
      onStage("open"); // a second tap skips the rest
      return;
    }
    if (stage !== "closed") return;
    onStage("opening");

    const root = scope.current;
    if (!root) return;
    if (reduce) {
      await animate(root, { opacity: 0 }, { duration: 0.4, ease: "easeOut" });
      onStage("open");
      return;
    }

    // Aim the step inside at the doorway, and zoom until its light fills the screen.
    const scene = root.querySelector<HTMLElement>("[data-scene]");
    const doorway = root.querySelector<HTMLElement>("[data-doorway]");
    let scale = 4;
    if (scene && doorway) {
      const s = scene.getBoundingClientRect();
      const d = doorway.getBoundingClientRect();
      scene.style.transformOrigin = `${d.left - s.left + d.width / 2}px ${d.top - s.top + d.height * 0.55}px`;
      scale = Math.max(window.innerWidth / d.width, window.innerHeight / d.height) * 1.2;
    }

    await animate([
      ["[data-hint]", { opacity: 0 }, { duration: 0.2, at: 0 }],
      ["[data-leaf='l']", { rotateY: 104 }, { duration: 1.3, ease: EASE_DOOR, at: 0 }],
      ["[data-leaf='r']", { rotateY: -104 }, { duration: 1.3, ease: EASE_DOOR, at: 0.09 }],
      ["[data-spill]", { opacity: 1, scaleY: 1 }, { duration: 1.2, ease: EASE_OUT, at: 0.32 }],
      ["[data-bloom]", { opacity: 1 }, { duration: 1.1, ease: EASE_OUT, at: 0.3 }],
      ["[data-scene]", { scale }, { duration: 1.05, ease: EASE_IN_OUT, at: 1.35 }],
      ["[data-flash]", { opacity: 1 }, { duration: 0.55, ease: EASE_OUT, at: 1.75 }],
    ]);
    onStage("revealing");
    await animate(root, { opacity: 0 }, { duration: 0.85, ease: EASE_OUT });
    onStage("open");
  }, [animate, onStage, reduce, scope, stage]);

  return (
    <div ref={scope} className="tr-gate" role="dialog" aria-modal="true" aria-label={title} onClick={stage === "opening" ? open : undefined}>
      <div data-scene className="tr-scene">
        <div className="tr-gate-wall">
          <div className="tr-gate-title">
            {invocation ? (
              <p lang="hi" className="text-[1.05rem] text-(--tr-ink-soft)">
                {invocation}
              </p>
            ) : null}
            <p className={`tr-display tr-balance text-(--tr-ink) ${titleClass[titleSize]}`}>{title}</p>
          </div>

          <div className="tr-door">
            <div data-bloom className="tr-bloom" />
            <span lang="hi" className="tr-display tr-shubh tr-shubh-l">
              {COPY.shubh}
            </span>
            <span lang="hi" className="tr-display tr-shubh tr-shubh-r">
              {COPY.labh}
            </span>
            <DoorFrame />
            <button type="button" data-wm-open data-doorway className="tr-doorway" onClick={open} aria-label={COPY.gateOpenLabel}>
              <span className="tr-interior">
                <Interior />
              </span>
              <span data-leaf="l" className="tr-leaf tr-leaf-l">
                <span className="tr-face tr-face-front">
                  <DoorLeafFace />
                </span>
                <span className="tr-face tr-face-back">
                  <DoorLeafBack />
                </span>
              </span>
              <span data-leaf="r" className="tr-leaf tr-leaf-r">
                <span className="tr-face tr-face-front tr-mirror">
                  <DoorLeafFace />
                </span>
                <span className="tr-face tr-face-back">
                  <DoorLeafBack />
                </span>
              </span>
            </button>
            <ToranString className="tr-string tr-string-l" />
            <ToranString className="tr-string tr-string-r" />
            <Toran className="tr-toran" />
            <Kalash className="tr-kalash" />
            <div className="tr-diyas">
              <Diya className="w-1/2" />
              <Diya className="w-1/2" />
            </div>
          </div>
        </div>

        <div className="tr-gate-floor">
          <div className="tr-step" />
          <div data-spill className="tr-spill" />
          <Rangoli flat className="tr-gate-rangoli" />
          <div className="tr-gate-words">
            {subtitle ? <p className="tr-balance text-[1.06rem] leading-snug text-(--tr-on-floor)">{subtitle}</p> : null}
            <motion.p
              data-hint
              className="tr-display mt-3 text-[1.2rem] text-(--tr-marigold)"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE_OUT, delay: 1.6 }}
            >
              {COPY.gateHint}
            </motion.p>
          </div>
        </div>
      </div>
      <div data-flash className="tr-flash" />
    </div>
  );
}
