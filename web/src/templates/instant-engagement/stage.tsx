"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { TIMING } from "./config";

/**
 * The print: the one piece of the page that moves on its own.
 *
 * The stage is published as data-in-stage on the root and instant.css does
 * the rest with transitions:
 * - "closed": the camera, the photo still inside it, one control.
 * - "printing": the photo is pushed out of the slot, drops and settles at a
 *   tilt, develops from milky grey-green into the picture, and the caption
 *   writes itself in the border.
 * - "open": final, nothing animating; re-renders (the editor's live preview
 *   re-renders on every keystroke) never replay anything.
 * skipIntro and pages without a hero start at "open". Scrolling past the
 * closed hero opens it, so the page is never stuck.
 */

type Stage = "closed" | "printing" | "open";

const StageContext = createContext<{ stage: Stage; open: () => void }>({ stage: "open", open: () => {} });

export function PrintStage({ gate, className, style, children }: { gate: boolean; className: string; style: CSSProperties; children: ReactNode }) {
  const [stage, setStage] = useState<Stage>("closed");
  const current: Stage = gate ? stage : "open";
  const stageRef = useRef(current);
  useEffect(() => {
    stageRef.current = current;
  }, [current]);

  const open = useCallback(() => {
    if (stageRef.current !== "closed") return;
    stageRef.current = "printing";
    setStage("printing");
  }, []);

  useEffect(() => {
    if (stage !== "printing") return;
    const id = window.setTimeout(() => setStage("open"), TIMING.done);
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
      <div className={className} style={style} data-in-stage={current}>
        <noscript>
          <style>{`[data-in-stage] .in-eject,[data-in-stage] .in-settle,[data-in-stage] .in-wipe,[data-in-stage] .in-after{transform:none!important;opacity:1!important}[data-in-stage] .in-wipe{opacity:0!important}[data-in-stage] .in-dev-img{opacity:1!important}[data-in-stage] .in-haze{opacity:0!important}.in-open-wrap{display:none!important}`}</style>
        </noscript>
        {children}
      </div>
    </StageContext.Provider>
  );
}

/** The intro's one control — gone once the photo starts printing. */
export function OpenButton({ label }: { label: string }) {
  const { stage, open } = useContext(StageContext);
  if (stage !== "closed") return null;
  return (
    <div className="in-open-wrap">
      <button
        type="button"
        data-wm-open
        className="in-btn in-btn-primary in-open"
        onClick={(event) => {
          const hadFocus = document.activeElement === event.currentTarget;
          open();
          if (hadFocus) document.querySelector<HTMLElement>("[data-in-names]")?.focus({ preventScroll: true });
        }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.8l1.4-2h4.6l1.4 2h1.8A2.5 2.5 0 0 1 20 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5z" />
          <circle cx="12" cy="12.5" r="3.5" />
        </svg>
        {label}
      </button>
    </div>
  );
}
