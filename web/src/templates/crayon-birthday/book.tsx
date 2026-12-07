"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { TIMING } from "./config";

/**
 * The drawing book: the one piece of the page that moves.
 *
 * The stage is published as data-cr-stage — "closed" (the card cover lies
 * over the page; every stroke is hidden), "drawing" (the cover flips up on
 * its spiral and the picture draws itself, crayon.css runs each stroke from
 * its own --d/--t), "open" (final, nothing animating). skipIntro starts at
 * "open". A guest who scrolls past the closed book gets it opened, never a
 * stuck page.
 */

type Stage = "closed" | "drawing" | "open";

export function DrawingBook({
  skipIntro,
  settle,
  cover,
  openLabel,
  children,
}: {
  skipIntro: boolean;
  /** ms after opening when the last stroke is down. */
  settle: number;
  cover: ReactNode;
  openLabel: string;
  children: ReactNode;
}) {
  const [stage, setStage] = useState<Stage>(skipIntro ? "open" : "closed");
  const current: Stage = skipIntro ? "open" : stage;
  const root = useRef<HTMLDivElement>(null);
  const stageRef = useRef(current);
  useEffect(() => {
    stageRef.current = current;
  }, [current]);

  const open = useCallback(() => {
    if (stageRef.current !== "closed") return;
    stageRef.current = "drawing";
    setStage("drawing");
  }, []);

  useEffect(() => {
    if (stage !== "drawing") return;
    const id = window.setTimeout(() => setStage("open"), Math.max(TIMING.settle, settle + 150));
    return () => window.clearTimeout(id);
  }, [stage, settle]);

  useEffect(() => {
    if (current !== "closed") return;
    const onScroll = () => {
      const el = root.current;
      if (!el) return;
      if (el.getBoundingClientRect().bottom < window.innerHeight * 0.45) open();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [current, open]);

  return (
    <div ref={root} className="cr-book" data-cr-stage={current}>
      <noscript>
        <style>{`[data-cr-stage] .cr-s{stroke-dashoffset:0!important;animation:none!important}[data-cr-stage] .cr-hand-letter{opacity:1!important}.cr-cover{display:none!important}`}</style>
      </noscript>
      <div className="cr-spiral" aria-hidden="true" />
      <div className="cr-sheet" tabIndex={-1} data-cr-sheet>
        {children}
      </div>
      {current !== "open" ? (
        <div className="cr-cover" inert={current !== "closed"}>
          {cover}
          <button
            type="button"
            data-wm-open
            className="cr-btn cr-btn-cover"
            onClick={(event) => {
              const hadFocus = document.activeElement === event.currentTarget;
              open();
              if (hadFocus) root.current?.querySelector<HTMLElement>("[data-cr-sheet]")?.focus({ preventScroll: true });
            }}
          >
            {openLabel}
          </button>
        </div>
      ) : null}
    </div>
  );
}
