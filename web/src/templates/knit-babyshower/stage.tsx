"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { CAST_ON_ROWS, ROWS } from "./chart";
import { TIMING } from "./config";

/**
 * The one moving piece. The stage is published as data-kn-stage on the root:
 *
 * - "cast-on": only the ribbing is on the needles, the ball of wool beside it,
 *   one line and one control — "Open the invitation" (data-wm-open);
 * - "knitting": the rows slide off the needle one after another, the needles
 *   ride up with them, the initials appear as their rows are worked, then the
 *   names, date and place (all CSS, timed from --kn-step in knit.css);
 * - "open": final, nothing animating; the needles are put away in the ball.
 *
 * skipIntro and pages without a hero start at "open". A guest who scrolls
 * past the closed hero gets the invitation open, never a stuck page.
 */

type Stage = "cast-on" | "knitting" | "open";

const StageContext = createContext<{ stage: Stage; open: () => void }>({ stage: "open", open: () => {} });

/** Rows, then the names and the three lines under them. */
const SETTLE = (ROWS - CAST_ON_ROWS - 1) * TIMING.step + TIMING.row + TIMING.afterRows + 1400;

export function Stage({ gate, className, style, children }: { gate: boolean; className: string; style: CSSProperties; children: ReactNode }) {
  const [stage, setStage] = useState<Stage>("cast-on");
  const current: Stage = gate ? stage : "open";
  const stageRef = useRef(current);
  useEffect(() => {
    stageRef.current = current;
  }, [current]);

  const open = useCallback(() => {
    if (stageRef.current !== "cast-on") return;
    stageRef.current = "knitting";
    setStage("knitting");
  }, []);

  useEffect(() => {
    if (stage !== "knitting") return;
    const id = window.setTimeout(() => setStage("open"), SETTLE);
    return () => window.clearTimeout(id);
  }, [stage]);

  useEffect(() => {
    if (current !== "cast-on") return;
    const onScroll = () => {
      if (window.scrollY > window.innerHeight * 0.2) open();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [current, open]);

  return (
    <StageContext.Provider value={{ stage: current, open }}>
      <div className={className} style={style} data-kn-stage={current}>
        <noscript>
          <style>{`[data-kn-stage] .kn-row,[data-kn-stage] .kn-after{opacity:1!important;transform:none!important;animation:none!important}[data-kn-stage] .kn-needles,[data-kn-stage] .kn-gate{display:none!important}[data-kn-stage] .kn-rest{opacity:1!important}`}</style>
        </noscript>
        {children}
      </div>
    </StageContext.Provider>
  );
}

/** The intro: one line and one control. Gone once the knitting starts. */
export function Gate({ line, label }: { line: string; label: string }) {
  const { stage, open } = useContext(StageContext);
  if (stage !== "cast-on") return null;
  return (
    <div className="kn-gate">
      <p className="kn-display kn-gate-line">{line}</p>
      <button
        type="button"
        data-wm-open
        className="kn-open"
        onClick={(event) => {
          const hadFocus = document.activeElement === event.currentTarget;
          open();
          if (hadFocus) document.querySelector<HTMLElement>("[data-kn-names]")?.focus({ preventScroll: true });
        }}
      >
        {label}
      </button>
    </div>
  );
}
