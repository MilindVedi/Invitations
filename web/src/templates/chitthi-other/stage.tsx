"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { COPY, TIMING } from "./config";

/**
 * The letter's arrival: the one piece of the page that moves.
 *
 * The stage is published as data-ch-stage on the root:
 * - "closed": the card lies folded in thirds, address side up, the page below
 *   inert and scroll-locked. One control: the folded card itself.
 * - "stamping": the postmark thumps onto the stamp; the card gives under it.
 * - "unfolding": the top third swings up on its fold, then the bottom third
 *   swings down (rotateX on real 3D panels), while the card slides into place.
 * - "open": final. The panels are gone and the real letter is shown.
 *
 * The letter's markup is rendered once in flow (the real, accessible letter,
 * which sets the card's height) and three more times inside the panels, each
 * panel showing its own third — so a letter of any length folds evenly.
 * skipIntro and pages without a hero start at "open".
 */

export type Stage = "closed" | "stamping" | "unfolding" | "open";

const PostContext = createContext<{ stage: Stage; open: () => void }>({ stage: "open", open: () => {} });

export function Post({
  gate,
  className,
  style,
  hero,
  children,
}: {
  gate: boolean;
  className: string;
  style: CSSProperties;
  hero: ReactNode;
  children: ReactNode;
}) {
  const [stage, setStage] = useState<Stage>("closed");
  const current: Stage = gate ? stage : "open";
  const stageRef = useRef(current);
  const timers = useRef<number[]>([]);
  const hadFocus = useRef(false);

  useEffect(() => {
    stageRef.current = current;
  }, [current]);

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const open = useCallback(() => {
    if (stageRef.current === "open") return;
    if (stageRef.current !== "closed") {
      // A second tap while it is opening finishes it at once.
      timers.current.forEach((id) => window.clearTimeout(id));
      setStage("open");
      return;
    }
    hadFocus.current = document.activeElement instanceof HTMLElement && document.activeElement.hasAttribute("data-wm-open");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stamp = reduced ? TIMING.reducedStamp : TIMING.stamp;
    const unfold = reduced ? TIMING.reducedUnfold : TIMING.unfold;
    stageRef.current = "stamping";
    setStage("stamping");
    timers.current.push(
      window.setTimeout(() => setStage("unfolding"), stamp),
      window.setTimeout(() => setStage("open"), stamp + unfold),
    );
  }, []);

  // Nothing scrolls behind a letter that has not been opened.
  useEffect(() => {
    if (current === "open") return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [current]);

  // A keyboard user who opened the letter carries on reading it.
  useEffect(() => {
    if (current === "open" && hadFocus.current) {
      hadFocus.current = false;
      document.querySelector<HTMLElement>("[data-ch-letter]")?.focus({ preventScroll: true });
    }
  }, [current]);

  return (
    <PostContext.Provider value={{ stage: current, open }}>
    <div className={className} style={style} data-ch-stage={current}>
      <noscript>
        <style>{`.ch-fold,.ch-open{display:none!important}.ch-letter{opacity:1!important}.ch-sheet{transform:none!important}.ch-page{opacity:1!important}`}</style>
      </noscript>
      {hero}
      <div className="ch-page" inert={current !== "open"}>
        {children}
      </div>
    </div>
    </PostContext.Provider>
  );
}

/** The folded card as one control. It sits over the middle third, above the folded flaps. */
export function OpenButton() {
  const { stage, open: onOpen } = useContext(PostContext);
  if (stage === "open") return null;
  return (
    <button type="button" data-wm-open className="ch-open" aria-label={COPY.openLabel} onClick={onOpen} disabled={stage === "unfolding"}>
      <span className="ch-open-hint" aria-hidden="true">
        {COPY.openHint}
      </span>
    </button>
  );
}
