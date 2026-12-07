"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/**
 * The one piece of the page that moves. The stage is published as
 * data-ta-stage on the root:
 *
 * - "closed": the sky only; the names and the legend wait (holding their
 *   space, so nothing shifts), and the "Connect the stars" button sits where
 *   the names will be.
 * - "drawing": the pen joins the stars into the initials, the joining star
 *   flares, then the names and the legend arrive (all timed in taare.css from
 *   per-element --d delays computed in model.ts).
 * - "open": final, nothing animating.
 *
 * skipIntro and pages without a hero start at "open". A guest who scrolls past
 * the closed chart gets it drawn rather than a page of hidden names.
 */

type Stage = "closed" | "drawing" | "open";

const SkyContext = createContext<{ stage: Stage; open: () => void }>({ stage: "open", open: () => {} });

export function Sky({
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
    stageRef.current = "drawing";
    setStage("drawing");
  }, []);

  useEffect(() => {
    if (stage !== "drawing") return;
    const id = window.setTimeout(() => setStage("open"), settleMs);
    return () => window.clearTimeout(id);
  }, [stage, settleMs]);

  useEffect(() => {
    if (current !== "closed") return;
    const onScroll = () => {
      if (window.scrollY > window.innerHeight * 0.25) open();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [current, open]);

  return (
    <SkyContext.Provider value={{ stage: current, open }}>
      <div className={className} style={style} data-ta-stage={current}>
        <noscript>
          <style>{`[data-ta-stage] .ta-seg,[data-ta-stage] .ta-cs,[data-ta-stage] .ta-hub,[data-ta-stage] .ta-after{opacity:1!important;transform:none!important}.ta-open-wrap{display:none!important}`}</style>
        </noscript>
        {children}
      </div>
    </SkyContext.Provider>
  );
}

/** The intro's one control. Gone once the drawing starts. */
export function OpenButton({ label }: { label: string }) {
  const { stage, open } = useContext(SkyContext);
  if (stage !== "closed") return null;
  return (
    <div className="ta-open-wrap">
      <button
        type="button"
        data-wm-open
        className="ta-btn ta-btn-primary ta-open"
        onClick={(event) => {
          const hadFocus = document.activeElement === event.currentTarget;
          open();
          if (hadFocus) document.querySelector<HTMLElement>("[data-ta-names]")?.focus({ preventScroll: true });
        }}
      >
        <svg viewBox="0 0 20 20" aria-hidden="true" className="ta-open-icon">
          <path d="M3 15L8 6L13 11L17 4" />
          <circle cx="3" cy="15" r="1.8" />
          <circle cx="8" cy="6" r="1.8" />
          <circle cx="13" cy="11" r="1.8" />
          <circle cx="17" cy="4" r="2.2" />
        </svg>
        {label}
      </button>
    </div>
  );
}
