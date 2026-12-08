"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { TIMING } from "./config";

/**
 * The stove: the one piece of the page that moves.
 *
 * The stage is published as data-ub-stage on the root — "closed" (a cold
 * patila on an unlit stove), "boiling" (the flame catches, the milk rises,
 * foams over the rim and runs down the sides, the flame is turned down, the
 * names appear; ubaal.css times every step), "open" (final, nothing but the
 * flame and a little steam moving). skipIntro and pages without a hero start
 * at "open".
 */

type Stage = "closed" | "boiling" | "open";

const StoveContext = createContext<{ stage: Stage; light: () => void }>({ stage: "open", light: () => {} });

export function Stove({ gate, className, style, children }: { gate: boolean; className: string; style: CSSProperties; children: ReactNode }) {
  const [stage, setStage] = useState<Stage>("closed");
  const current: Stage = gate ? stage : "open";
  const stageRef = useRef(current);
  useEffect(() => {
    stageRef.current = current;
  }, [current]);

  const light = useCallback(() => {
    if (stageRef.current !== "closed") return;
    stageRef.current = "boiling";
    setStage("boiling");
  }, []);

  useEffect(() => {
    if (stage !== "boiling") return;
    const id = window.setTimeout(() => setStage("open"), TIMING.settle);
    return () => window.clearTimeout(id);
  }, [stage]);

  // A guest who scrolls past the closed hero gets the invitation open, never a stuck page.
  useEffect(() => {
    if (current !== "closed") return;
    const onScroll = () => {
      if (window.scrollY > window.innerHeight * 0.2) light();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [current, light]);

  return (
    <StoveContext.Provider value={{ stage: current, light }}>
      <div className={className} style={style} data-ub-stage={current}>
        <noscript>
          <style>{`[data-ub-stage] .ub-anim{animation:none!important;opacity:1!important}[data-ub-stage] .ub-crown{transform:translateY(6px)!important}[data-ub-stage] .ub-drip,[data-ub-stage] .ub-over{transform:none!important}[data-ub-stage] .ub-flames{transform:scale(0.9,0.62)!important}[data-ub-stage] .ub-after{opacity:1!important;transform:none!important}.ub-open-wrap{display:none!important}`}</style>
        </noscript>
        {children}
      </div>
    </StoveContext.Provider>
  );
}

/** The intro's one control. Gone once the flame is lit. */
export function LightButton({ label, hint }: { label: string; hint: string }) {
  const { stage, light } = useContext(StoveContext);
  if (stage !== "closed") return null;
  return (
    <div className="ub-open-wrap">
      <button
        type="button"
        data-wm-open
        className="ub-open"
        onClick={(event) => {
          const hadFocus = document.activeElement === event.currentTarget;
          light();
          if (hadFocus) document.querySelector<HTMLElement>("[data-ub-names]")?.focus({ preventScroll: true });
        }}
      >
        <svg className="ub-open-flame" viewBox="0 0 12 16" aria-hidden="true">
          <path d="M6 0.8C7.6 3.6 10.6 6 10.6 9.6A4.6 4.6 0 0 1 1.4 9.6C1.4 7.4 2.9 6 3.8 4.6C4.2 6 4.9 6.8 5.6 7.1C5.4 4.9 5.4 2.9 6 0.8Z" />
        </svg>
        {label}
      </button>
      <p className="ub-open-hint">{hint}</p>
    </div>
  );
}
