"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { TIMING } from "./config";

/**
 * The one piece of the page that moves. The stage is published as
 * data-gd-stage on the root:
 *
 * - "closed": the pallu laid out empty, the border's middle still unwoven,
 *   one control (data-wm-open).
 * - "filling": the blessings drop into the lap one after another, then the
 *   name is woven into the border row by row and the words below fade in.
 *   godh.css times all of it from TIMING (timingVars on the root).
 * - "open": final, nothing animating.
 *
 * skipIntro and pages without a hero start "open". A guest who scrolls past
 * the closed hero gets the invitation filled, never a stuck page.
 */

type Stage = "closed" | "filling" | "open";

const StageContext = createContext<{ stage: Stage; open: () => void }>({
  stage: "open",
  open: () => {},
});

export function GodhStage({ gate, className, style, children }: { gate: boolean; className: string; style: CSSProperties; children: ReactNode }) {
  const [stage, setStage] = useState<Stage>("closed");
  const current: Stage = gate ? stage : "open";
  const stageRef = useRef(current);
  useEffect(() => {
    stageRef.current = current;
  }, [current]);

  const open = useCallback(() => {
    if (stageRef.current !== "closed") return;
    stageRef.current = "filling";
    setStage("filling");
  }, []);

  useEffect(() => {
    if (stage !== "filling") return;
    const id = window.setTimeout(() => setStage("open"), TIMING.settle);
    return () => window.clearTimeout(id);
  }, [stage]);

  useEffect(() => {
    if (!gate) return;
    const onScroll = () => {
      if (stageRef.current === "closed" && window.scrollY > window.innerHeight * 0.2) open();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [gate, open]);

  return (
    <StageContext.Provider value={{ stage: current, open }}>
      <div className={className} style={style} data-gd-stage={current}>
        <noscript>
          <style>{`[data-gd-stage] .gd-obj,[data-gd-stage] .gd-shadow,[data-gd-stage] .gd-after,[data-gd-stage] .gd-hollow{opacity:1!important;animation:none!important}[data-gd-stage] .gd-weft{display:none!important}.gd-open-wrap{display:none!important}`}</style>
        </noscript>
        {children}
      </div>
    </StageContext.Provider>
  );
}

/** The intro's one control. Gone once the lap starts filling. */
export function OpenButton({ label, lead }: { label: string; lead: string }) {
  const { stage, open } = useContext(StageContext);
  if (stage !== "closed") return null;
  return (
    <div className="gd-open-wrap">
      <p className="gd-lead">{lead}</p>
      <button
        type="button"
        data-wm-open
        className="gd-open"
        onClick={(event) => {
          const hadFocus = document.activeElement === event.currentTarget;
          open();
          if (hadFocus) document.querySelector<HTMLElement>("[data-gd-names]")?.focus({ preventScroll: true });
        }}
      >
        {label}
      </button>
    </div>
  );
}
