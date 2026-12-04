"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { hashString, seeded } from "../kit/random";
import { COPY, TIMING } from "./config";
import { GirihField, Star8 } from "./ornaments";

/**
 * The hero and its gate. Before opening: the night, and one gold star at the
 * centre (a real <button data-wm-open>). The tap turns the star a quarter of
 * its symmetry and sets it down as the seed of the tiling; noor.css then
 * draws the girih ring by ring outward from it, the lamplight rises in the
 * middle and pushes the pattern back, and the crescent and the names come out
 * of the light. The page below is in the DOM throughout, inert and
 * scroll-locked until the tiling has reached the edges.
 *
 * Everything visual keys off data-nr-stage; this component only keeps time.
 */

type Stage = "closed" | "assembling" | "open";

/** A sparse sky of pinpoint stars, scattered per invitation (seeded, so server and browser agree). */
function sky(seed: string): CSSProperties[] {
  const random = seeded(hashString(seed));
  return Array.from({ length: 44 }, () => {
    const big = random() > 0.82;
    return {
      left: `${(random() * 100).toFixed(2)}%`,
      top: `${(random() * 100).toFixed(2)}%`,
      width: big ? 3 : 2,
      height: big ? 3 : 2,
      opacity: Number((0.25 + random() * 0.55).toFixed(2)),
    };
  });
}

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

export function NoorGate({
  words,
  seed,
  skipIntro = false,
  rememberKey,
  children,
}: {
  /** The hero's words (crescent, invocation, names, date, place). */
  words: ReactNode;
  /** Scatters the sky's stars. */
  seed: string;
  skipIntro?: boolean;
  /** sessionStorage key; null = always start closed (previews). */
  rememberKey: string | null;
  children: ReactNode;
}) {
  const openedBefore = useOpenedBefore(rememberKey);
  const [stage, setStage] = useState<Stage>("closed");
  const current: Stage = (openedBefore || skipIntro) && stage === "closed" ? "open" : stage;
  const button = useRef<HTMLButtonElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const timer = useRef<number | null>(null);
  const hadFocus = useRef(false);

  // Nothing scrolls behind a closed invitation.
  useEffect(() => {
    if (current === "open") return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [current]);

  // A keyboard user who opened it continues from the names, not from nowhere.
  useEffect(() => {
    if (current === "open" && hadFocus.current) {
      hadFocus.current = false;
      text.current?.focus({ preventScroll: true });
    }
  }, [current]);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  const finish = useCallback(() => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
    hadFocus.current = document.activeElement === button.current;
    setStage("open");
  }, []);

  const onTap = useCallback(() => {
    if (stage === "assembling") {
      // A second tap shows everything at once.
      finish();
      return;
    }
    if (stage !== "closed") return;
    if (rememberKey) {
      try {
        sessionStorage.setItem(rememberKey, "1");
      } catch {
        // Private mode: the gate is simply closed again next time.
      }
    }
    setStage("assembling");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timer.current = window.setTimeout(finish, reduce ? TIMING.reducedOpenAt : TIMING.openAt);
  }, [finish, rememberKey, stage]);

  return (
    <div className="nr-court" data-nr-stage={current}>
      <noscript>
        <style>{`.nr-w{opacity:1!important;filter:none!important;transform:none!important}.nr-tile{stroke-dashoffset:0!important;animation:none!important}.nr-noor,.nr-frame{opacity:1!important;transform:none!important}.nr-gate,.nr-hint{display:none!important}`}</style>
      </noscript>

      <header className="nr-hero">
        <div className="nr-sky" aria-hidden="true">
          {sky(seed).map((style, i) => (
            <span key={i} style={style} />
          ))}
        </div>
        <div className="nr-field-wrap" aria-hidden="true">
          <GirihField className="nr-field" />
        </div>
        <div className="nr-noor" aria-hidden="true" />
        <span className="nr-frame" aria-hidden="true">
          <Star8 size={22} className="nr-frame-star nr-frame-tl" />
          <Star8 size={22} className="nr-frame-star nr-frame-tr" />
          <Star8 size={22} className="nr-frame-star nr-frame-bl" />
          <Star8 size={22} className="nr-frame-star nr-frame-br" />
        </span>

        <div ref={text} tabIndex={-1} className="nr-hero-words">
          {words}
        </div>

        {current !== "open" ? (
          <>
            <button
              ref={button}
              type="button"
              data-wm-open
              className="nr-gate"
              onClick={onTap}
              aria-label={current === "assembling" ? COPY.skipLabel : COPY.openLabel}
            >
              <span className="nr-gate-glow" aria-hidden="true" />
              <Star8 size={100} inner className="nr-gate-star" />
            </button>
            <p className="nr-hint" aria-hidden="true">
              {COPY.gateHint}
            </p>
          </>
        ) : null}
      </header>

      <div className="nr-page" inert={current !== "open"}>
        {children}
      </div>
    </div>
  );
}
