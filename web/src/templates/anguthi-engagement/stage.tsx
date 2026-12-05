"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/**
 * The ring moment's state, published as data-ag-stage on the root:
 * "closed" (two rings resting apart, nothing else), "joining" (they glide in
 * and interlock; anguthi.css times the glint, the engraving, the hallmark and
 * the caption from per-element delays), "open" (final, nothing animating).
 * skipIntro and pages without a hero start at "open". The page below the hero
 * is always real; scrolling past the closed hero simply opens it.
 */

type Stage = "closed" | "joining" | "open";

const StageContext = createContext<{ stage: Stage; open: () => void }>({ stage: "open", open: () => {} });

export function RingStage({
  gate,
  settleMs,
  className,
  style,
  children,
}: {
  gate: boolean;
  settleMs: number;
  className: string;
  style: CSSProperties;
  children: ReactNode;
}) {
  const [stage, setStage] = useState<Stage>("closed");
  const current: Stage = gate ? stage : "open";
  const stageRef = useRef(current);
  useEffect(() => {
    stageRef.current = current;
  }, [current]);

  const open = useCallback(() => {
    if (stageRef.current !== "closed") return;
    stageRef.current = "joining";
    setStage("joining");
  }, []);

  useEffect(() => {
    if (stage !== "joining") return;
    const id = window.setTimeout(() => setStage("open"), settleMs);
    return () => window.clearTimeout(id);
  }, [stage, settleMs]);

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
      <div className={className} style={style} data-ag-stage={current}>
        <noscript>
          <style>{`[data-ag-stage] .ag-ring{transform:none!important}[data-ag-stage] .ag-letter{fill-opacity:1!important}[data-ag-stage] .ag-after,[data-ag-stage] .ag-stamp{opacity:1!important;transform:none!important}.ag-open-wrap{display:none!important}`}</style>
        </noscript>
        {children}
      </div>
    </StageContext.Provider>
  );
}

/** The intro's one control. Gone once the rings start to move. */
export function OpenButton({ label }: { label: string }) {
  const { stage, open } = useContext(StageContext);
  if (stage !== "closed") return null;
  return (
    <div className="ag-open-wrap">
      <button
        type="button"
        data-wm-open
        className="ag-open"
        onClick={(event) => {
          const hadFocus = document.activeElement === event.currentTarget;
          open();
          if (hadFocus) document.querySelector<HTMLElement>("[data-ag-names]")?.focus({ preventScroll: true });
        }}
      >
        {label}
      </button>
    </div>
  );
}
