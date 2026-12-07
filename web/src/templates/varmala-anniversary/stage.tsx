"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { TIMING } from "./config";

/**
 * The one piece of state on the page: whether the garlands have been
 * exchanged. Published as data-vm-stage on the root — "closed" (each garland
 * held at the far edge, by the other person), "exchanging" (they cross and
 * swing on; varmala.css runs it as spring-curved transitions), "open" (final,
 * nothing moving). skipIntro and pages without a hero start at "open".
 */

type Stage = "closed" | "exchanging" | "open";

const StageContext = createContext<{ stage: Stage; open: () => void }>({ stage: "open", open: () => {} });

export function VarmalaStage({ gate, className, style, children }: { gate: boolean; className: string; style: CSSProperties; children: ReactNode }) {
  const [stage, setStage] = useState<Stage>("closed");
  const current: Stage = gate ? stage : "open";
  const stageRef = useRef(current);
  useEffect(() => {
    stageRef.current = current;
  }, [current]);

  const open = useCallback(() => {
    if (stageRef.current !== "closed") return;
    stageRef.current = "exchanging";
    setStage("exchanging");
  }, []);

  useEffect(() => {
    if (stage !== "exchanging") return;
    const id = window.setTimeout(() => setStage("open"), TIMING.settle);
    return () => window.clearTimeout(id);
  }, [stage]);

  // A guest who scrolls on without tapping still sees the garlands exchanged, never a page left half-done.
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
      <div className={className} style={style} data-vm-stage={current}>
        <noscript>
          <style>{`[data-vm-stage] .vm-travel,[data-vm-stage] .vm-swing{transform:none!important}.vm-open-slot button{display:none!important}`}</style>
        </noscript>
        {children}
      </div>
    </StageContext.Provider>
  );
}

/** The intro's one control. Its slot keeps its height once it goes, so the names never jump. */
export function OpenButton({ label }: { label: string }) {
  const { stage, open } = useContext(StageContext);
  return (
    <div className="vm-open-slot">
      {stage === "closed" ? (
        <button
          type="button"
          data-wm-open
          className="vm-open"
          onClick={(event) => {
            const hadFocus = document.activeElement === event.currentTarget;
            open();
            if (hadFocus) document.querySelector<HTMLElement>("[data-vm-names]")?.focus({ preventScroll: true });
          }}
        >
          {label}
        </button>
      ) : null}
    </div>
  );
}
