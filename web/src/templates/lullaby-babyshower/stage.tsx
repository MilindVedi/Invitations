"use client";

import { MotionConfig, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { MobileScene } from "./mobile";

/**
 * The opening. The hero *is* the gate: the mobile lowers over the dusk sky and
 * waits; tapping the moon switches it on like a night light and the
 * invitation rises beneath it. The page is rendered from the start (link
 * previews, no-JS readers) but inert and scroll-locked until then.
 *
 * Stage is published as data-lb-stage; lullaby.css keys the glow, the dimming
 * sky and the hero words off it.
 */

type Stage = "closed" | "opening" | "open";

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

export interface LullabyStageProps {
  skipIntro: boolean;
  /** sessionStorage key; null = always start closed (previews). */
  rememberKey: string | null;
  seed: number;
  gateLine: string;
  gateHint: string;
  openLabel: string;
  /** Hero words (names, subtitle, date) — server-rendered. */
  heroCopy: ReactNode;
  /** Everything below the hero. */
  children: ReactNode;
}

export function LullabyStage({ skipIntro, rememberKey, seed, gateLine, gateHint, openLabel, heroCopy, children }: LullabyStageProps) {
  const openedBefore = useOpenedBefore(rememberKey);
  const [stage, setStage] = useState<Stage>("closed");
  // True once hydrated: the hint waits for the mobile, which only lowers with JS.
  const ready = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const jostle = useRef<(() => void) | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const reduce = useReducedMotion();
  const current: Stage = (openedBefore || skipIntro) && stage === "closed" ? "open" : stage;

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Nothing scrolls behind the gate.
  useEffect(() => {
    if (current === "open") return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [current]);

  const onMoon = () => {
    if (current === "open") {
      jostle.current?.();
      return;
    }
    if (current === "opening") {
      // A second tap skips the rest of the opening.
      window.clearTimeout(timer.current);
      setStage("open");
      return;
    }
    if (rememberKey) {
      try {
        sessionStorage.setItem(rememberKey, "1");
      } catch {
        // Private mode: the gate simply shows again next time.
      }
    }
    jostle.current?.();
    setStage("opening");
    timer.current = window.setTimeout(() => setStage("open"), reduce ? 350 : 1500);
  };

  return (
    // "user": Motion skips movement for people who prefer reduced motion, without changing the markup.
    <MotionConfig reducedMotion="user">
      <div className="lb-stage" data-lb-stage={current} data-lb-ready={ready ? "" : undefined}>
        <noscript>
          <style>{`.lb-drop{transform:none!important}.lb-gate-hint{display:none!important}.lb-rise{opacity:1!important;transform:none!important;filter:none!important}.lb-dusk{opacity:1!important}`}</style>
        </noscript>
        <header className="lb-hero">
          <div className="lb-dusk" aria-hidden="true" />
          <MobileScene settled={skipIntro} open={current === "open"} seed={seed} openLabel={openLabel} onMoon={onMoon} jostleRef={jostle} />
          <div className="lb-hero-words">
            <div className="lb-hero-copy" inert={current === "closed"}>
              {heroCopy}
            </div>
            <div className="lb-gate-hint" aria-hidden={current !== "closed" || undefined}>
              <p className="lb-display text-[clamp(1.9rem,8.5vw,2.5rem)] leading-none text-(--lb-ink)">{gateLine}</p>
              <p className="mt-3 text-[1.0625rem] font-semibold text-(--lb-ink-soft)">{gateHint}</p>
            </div>
          </div>
        </header>
        <div className="lb-page" inert={current !== "open"}>
          {children}
        </div>
      </div>
    </MotionConfig>
  );
}
