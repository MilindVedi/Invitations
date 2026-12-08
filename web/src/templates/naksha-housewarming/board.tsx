"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { TIMING } from "./config";

/**
 * The drawing board: the one piece of the page that moves. The stage is
 * published as data-nk-stage on the root — "closed" (a blank sheet, the title
 * block's empty cells, one button), "drawing" (naksha.css runs the plan's
 * timeline: lines, doors, colour, the lettering), "open" (final, still).
 * skipIntro and pages without a hero start at "open".
 */

type Stage = "closed" | "drawing" | "open";

const BoardContext = createContext<{ stage: Stage; open: () => void }>({ stage: "open", open: () => {} });

export function Board({ gate, className, style, children }: { gate: boolean; className: string; style: CSSProperties; children: ReactNode }) {
  const [stage, setStage] = useState<Stage>("closed");
  const current: Stage = gate ? stage : "open";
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
    const id = window.setTimeout(() => setStage("open"), TIMING.settle);
    return () => window.clearTimeout(id);
  }, [stage]);

  // A guest who scrolls past the closed sheet gets the invitation open, never a stuck page.
  useEffect(() => {
    if (current !== "closed") return;
    const onScroll = () => {
      if (window.scrollY > window.innerHeight * 0.2) open();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [current, open]);

  return (
    <BoardContext.Provider value={{ stage: current, open }}>
      <div className={className} style={style} data-nk-stage={current}>
        <noscript>
          <style>{`[data-nk-stage] .nk-plan *,[data-nk-stage] .nk-block *{animation:none!important}.nk-open-wrap{display:none!important}`}</style>
        </noscript>
        {children}
      </div>
    </BoardContext.Provider>
  );
}

/** The intro's one control. Gone once the drawing starts. */
export function OpenButton({ label }: { label: string }) {
  const { stage, open } = useContext(BoardContext);
  if (stage !== "closed") return null;
  return (
    <div className="nk-open-wrap">
      <button
        type="button"
        data-wm-open
        className="nk-open"
        onClick={(event) => {
          const hadFocus = document.activeElement === event.currentTarget;
          open();
          if (hadFocus) document.querySelector<HTMLElement>("[data-nk-name]")?.focus({ preventScroll: true });
        }}
      >
        {label}
      </button>
    </div>
  );
}
