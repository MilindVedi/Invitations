"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/**
 * The player: the one piece of the page that moves. The stage is published
 * as data-gm-stage on the root and gramophone.css plays everything from it:
 *
 *   "sleeve"  — the LP lies on the turntable in its sleeve, the record
 *               peeking out of the top; the names wait underneath.
 *   "playing" — the sleeve is drawn away and the record carried onto the
 *               platter, it settles, the tonearm swings over and drops, the
 *               platter spins up into 33⅓ rpm, the names come in.
 *   "still"   — skipIntro and pages without a gate: record on, needle down,
 *               spinning, nothing else to wait for.
 *
 * data-gm-needle="up" lifts the tonearm and stops the platter where it is
 * (the guest's control — continuous motion must be stoppable).
 * There is no sound, ever.
 */

type Stage = "sleeve" | "playing" | "still";

interface PlayerState {
  stage: Stage;
  needleUp: boolean;
  open: () => void;
  toggleNeedle: () => void;
}

const PlayerContext = createContext<PlayerState>({ stage: "still", needleUp: false, open: () => {}, toggleNeedle: () => {} });

export function Player({ gate, className, style, children }: { gate: boolean; className: string; style: CSSProperties; children: ReactNode }) {
  const [stage, setStage] = useState<Stage>("sleeve");
  const [needleUp, setNeedleUp] = useState(false);
  const [toggled, setToggled] = useState(false);
  const current: Stage = gate ? stage : "still";
  const stageRef = useRef(current);
  useEffect(() => {
    stageRef.current = current;
  }, [current]);

  const open = useCallback(() => {
    if (stageRef.current !== "sleeve") return;
    stageRef.current = "playing";
    setStage("playing");
  }, []);

  const toggleNeedle = useCallback(() => {
    setToggled(true);
    setNeedleUp((up) => !up);
  }, []);

  // A guest who scrolls past the sleeve gets the record on, never a half-closed page.
  useEffect(() => {
    if (current !== "sleeve") return;
    const onScroll = () => {
      if (window.scrollY > window.innerHeight * 0.2) open();
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [current, open]);

  return (
    <PlayerContext.Provider value={{ stage: current, needleUp, open, toggleNeedle }}>
      <div
        className={className}
        style={style}
        data-gm-stage={current}
        data-gm-needle={needleUp ? "up" : "down"}
        data-gm-toggled={toggled ? "true" : undefined}
      >
        <noscript>
          <style>{`[data-gm-stage] .gm-sleeve{display:none!important}[data-gm-stage] .gm-disc-slot,[data-gm-stage] .gm-disc-drop{transform:none!important}[data-gm-stage] .gm-arm{transform:rotate(var(--gm-arm-play))!important}[data-gm-stage] .gm-beat{opacity:1!important;transform:none!important;animation:none!important}.gm-open-wrap{display:none!important}`}</style>
        </noscript>
        {children}
      </div>
    </PlayerContext.Provider>
  );
}

/** The intro's one control, under the turntable. Gone once the record is on. */
export function OpenButton({ label }: { label: string }) {
  const { stage, open } = useContext(PlayerContext);
  if (stage !== "sleeve") return null;
  return (
    <div className="gm-open-wrap">
      <button
        type="button"
        data-wm-open
        className="gm-btn gm-btn-primary gm-open"
        onClick={(event) => {
          const hadFocus = document.activeElement === event.currentTarget;
          open();
          // The button is gone after this render; hand keyboard focus to the names.
          if (hadFocus) requestAnimationFrame(() => document.querySelector<HTMLElement>("[data-gm-names]")?.focus({ preventScroll: true }));
        }}
      >
        <span className="gm-open-dot" aria-hidden="true" />
        {label}
      </button>
    </div>
  );
}

/** Lift the needle / play it again — shown once the record is on. */
export function NeedleToggle({ up, down }: { up: string; down: string }) {
  const { stage, needleUp, toggleNeedle } = useContext(PlayerContext);
  if (stage === "sleeve") return null;
  return (
    <button type="button" className="gm-needle gm-beat" onClick={toggleNeedle}>
      <span className="gm-needle-icon" aria-hidden="true" />
      {needleUp ? down : up}
    </button>
  );
}
