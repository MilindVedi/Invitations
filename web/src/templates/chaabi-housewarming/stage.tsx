"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { COPY, TIMING } from "./config";

/**
 * The one moment that moves. The stage is published as data-ck-stage on the
 * template root and chaabi.css does the rest:
 *
 *   "closed"  — the key hangs just under the padlock, the tag shows its date;
 *   "opening" — the key slides in, turns in two clicks, the shackle springs,
 *               the tag swings round to the names, the words arrive;
 *   "open"    — final, nothing animating.
 *
 * skipIntro and pages without a hero start "open". A guest who scrolls past
 * the closed lock gets the invitation opened, never a stuck page.
 */

type Stage = "closed" | "opening" | "open";

const StageContext = createContext<{ stage: Stage; open: () => void }>({ stage: "open", open: () => {} });

export function ChaabiStage({ gate, className, style, children }: { gate: boolean; className: string; style: CSSProperties; children: ReactNode }) {
  const [stage, setStage] = useState<Stage>("closed");
  const current: Stage = gate ? stage : "open";
  const stageRef = useRef(current);
  useEffect(() => {
    stageRef.current = current;
  }, [current]);

  const open = useCallback(() => {
    if (stageRef.current !== "closed") return;
    stageRef.current = "opening";
    setStage("opening");
  }, []);

  useEffect(() => {
    if (stage !== "opening") return;
    const id = window.setTimeout(() => setStage("open"), TIMING.settle);
    return () => window.clearTimeout(id);
  }, [stage]);

  useEffect(() => {
    if (current !== "closed") return;
    const onScroll = () => {
      if (window.scrollY > window.innerHeight * 0.25) {
        stageRef.current = "open";
        setStage("open");
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [current]);

  return (
    <StageContext.Provider value={{ stage: current, open }}>
      <div className={className} style={style} data-ck-stage={current}>
        <noscript>
          <style>{NO_SCRIPT}</style>
        </noscript>
        {children}
      </div>
    </StageContext.Provider>
  );
}

/** Without JavaScript the lock is shown already open. */
const NO_SCRIPT = `[data-ck-stage] .ck-rig{transform:none!important}[data-ck-stage] .ck-turn{transform:rotateY(45deg)!important}[data-ck-stage] .ck-swing{transform:rotateY(90deg)!important}[data-ck-stage] .ck-shackle{transform:translateY(-0.875em)!important}[data-ck-stage] .ck-hang{transform:translateY(0.75em)!important}[data-ck-stage] .ck-beat{opacity:1!important;transform:none!important}.ck-open{display:none!important}`;

/**
 * The intro's one control: a transparent button over the lock, with the
 * visible hint at its foot. Gone once the key turns.
 */
export function OpenButton() {
  const { stage, open } = useContext(StageContext);
  if (stage !== "closed") return null;
  return (
    <button
      type="button"
      data-wm-open
      className="ck-open"
      aria-label={COPY.openLabel}
      onClick={(event) => {
        const hadFocus = document.activeElement === event.currentTarget;
        open();
        if (hadFocus) document.querySelector<HTMLElement>("[data-ck-names]")?.focus({ preventScroll: true });
      }}
    >
      <span className="ck-open-hint">{COPY.openHint}</span>
    </button>
  );
}
