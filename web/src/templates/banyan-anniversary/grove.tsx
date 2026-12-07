"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { TIMING } from "./config";

/**
 * The page's one moving piece, as a stage published on the root
 * (data-by-stage): "closed" — only the carved heart, bare of rings;
 * "growing" — the rings come out a year at a time, the bark closes, the names
 * arrive (all CSS, banyan.css); "open" — final, nothing animating.
 * skipIntro and pages without a hero start at "open". A guest who scrolls
 * past the closed hero gets it opened, never a stuck page.
 */

type Stage = "closed" | "growing" | "open";

const GroveContext = createContext<{ stage: Stage; open: () => void }>({ stage: "open", open: () => {} });

export function Grove({ gate, className, style, children }: { gate: boolean; className: string; style: CSSProperties; children: ReactNode }) {
  const [stage, setStage] = useState<Stage>("closed");
  const current: Stage = gate ? stage : "open";
  const stageRef = useRef(current);
  useEffect(() => {
    stageRef.current = current;
  }, [current]);

  const open = useCallback(() => {
    if (stageRef.current !== "closed") return;
    stageRef.current = "growing";
    setStage("growing");
  }, []);

  useEffect(() => {
    if (stage !== "growing") return;
    const id = window.setTimeout(() => setStage("open"), TIMING.settle);
    return () => window.clearTimeout(id);
  }, [stage]);

  useEffect(() => {
    if (current !== "closed") return;
    const onScroll = () => {
      if (window.scrollY > window.innerHeight * 0.2) open();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [current, open]);

  return (
    <GroveContext.Provider value={{ stage: current, open }}>
      <div className={className} style={style} data-by-stage={current}>
        <noscript>
          <style>{`[data-by-stage] .by-ring,[data-by-stage] .by-bark-g,[data-by-stage] .by-checks,[data-by-stage] .by-after{opacity:1!important;transform:none!important}.by-open-wrap{display:none!important}`}</style>
        </noscript>
        {children}
      </div>
    </GroveContext.Provider>
  );
}

/** The intro's one control. Gone once the rings start growing. */
export function OpenButton({ label }: { label: string }) {
  const { stage, open } = useContext(GroveContext);
  if (stage !== "closed") return null;
  return (
    <div className="by-open-wrap">
      <button
        type="button"
        data-wm-open
        className="by-btn by-btn-primary by-open"
        onClick={(event) => {
          const hadFocus = document.activeElement === event.currentTarget;
          open();
          if (hadFocus) document.querySelector<HTMLElement>("[data-by-names]")?.focus({ preventScroll: true });
        }}
      >
        {label}
      </button>
    </div>
  );
}
