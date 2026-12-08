"use client";

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { BANGLES, dropDelays, TIMING } from "./config";

/**
 * The bangle moment — the one piece of the page that moves.
 *
 * The stage is published as data-vk-stage on the root: "closed" (an empty
 * velvet roll and one button), "stacking" (bangles slide down the roll one by
 * one and land with a bounce and a glint; valaikappu.css times each from its
 * --d, then the names and the lines under them arrive), "open" (final, nothing
 * animating). skipIntro and pages without a hero start at "open". The page
 * below the hero is always real; scrolling past the closed hero opens it.
 */

type Stage = "closed" | "stacking" | "open";

const StageContext = createContext<{ stage: Stage; open: () => void }>({ stage: "open", open: () => {} });

export function BangleStage({ gate, className, style, children }: { gate: boolean; className: string; style: CSSProperties; children: ReactNode }) {
  const [stage, setStage] = useState<Stage>("closed");
  const current: Stage = gate ? stage : "open";
  const stageRef = useRef(current);
  useEffect(() => {
    stageRef.current = current;
  }, [current]);

  const open = useCallback(() => {
    if (stageRef.current !== "closed") return;
    stageRef.current = "stacking";
    setStage("stacking");
  }, []);

  useEffect(() => {
    if (stage !== "stacking") return;
    const id = window.setTimeout(() => setStage("open"), TIMING.settle);
    return () => window.clearTimeout(id);
  }, [stage]);

  useEffect(() => {
    if (!gate) return;
    // A guest who scrolls past the closed hero gets the invitation open, never a stuck page.
    const onScroll = () => {
      if (stageRef.current === "closed" && window.scrollY > window.innerHeight * 0.2) open();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [gate, open]);

  return (
    <StageContext.Provider value={{ stage: current, open }}>
      <div className={className} style={style} data-vk-stage={current}>
        <noscript>
          <style>{`[data-vk-stage] .vk-b{transform:none!important;opacity:1!important}[data-vk-stage] .vk-after{opacity:1!important;transform:none!important}.vk-open-wrap{display:none!important}`}</style>
        </noscript>
        {children}
      </div>
    </StageContext.Provider>
  );
}

/** The intro's one control: the guest adds the first bangle and the rest follow. Gone once they start. */
export function OpenButton({ label, ariaLabel }: { label: string; ariaLabel: string }) {
  const { stage, open } = useContext(StageContext);
  if (stage !== "closed") return null;
  return (
    <div className="vk-open-wrap">
      <button
        type="button"
        data-wm-open
        className="vk-btn vk-btn-primary vk-open"
        aria-label={ariaLabel}
        onClick={(event) => {
          const hadFocus = document.activeElement === event.currentTarget;
          open();
          if (hadFocus) document.querySelector<HTMLElement>("[data-vk-names]")?.focus({ preventScroll: true });
        }}
      >
        <span className="vk-open-ring" aria-hidden="true" />
        {label}
      </button>
    </div>
  );
}

/* ------------------------------------------------------------- the stack */

const CX = 100;
/** Bangle ellipse: wide and shallow, seen from just above. */
const RX = 48;
const RY = 10.5;
/** Where the bottom bangle rests, and how far apart they sit. */
const BOTTOM = 226;
const STEP = 8.6;
/** Where every bangle starts its slide: just above the roll's cap. */
const START = 24;
/** Glass, glass, gold — gold bangles are thinner. */
const KINDS = ["a", "b", "c"] as const;

const back = (y: number) => `M ${CX - RX} ${y} A ${RX} ${RY} 0 0 1 ${CX + RX} ${y}`;
const front = (y: number) => `M ${CX - RX} ${y} A ${RX} ${RY} 0 0 0 ${CX + RX} ${y}`;
const SPARK = "M0 -7 L1.3 -1.3 L7 0 L1.3 1.3 L0 7 L-1.3 1.3 L-7 0 L-1.3 -1.3 Z";

/**
 * A velvet bangle roll — the cylinder a bangle-seller stacks glass on — with
 * the bangles in front of and behind it. Every bangle is drawn twice (its far
 * half behind the roll, its near half in front) and both halves share one
 * delay so they fall as one ring. `still` draws the finished stack with no
 * motion at all (the closing).
 */
export function BangleStack({ still = false, className = "" }: { still?: boolean; className?: string }) {
  const id = useId().replace(/:/g, "");
  const delays = dropDelays();
  const bangles = Array.from({ length: BANGLES }, (_, i) => {
    const y = BOTTOM - i * STEP;
    const kind = KINDS[i % 3];
    return { i, y, kind, style: { "--d": `${delays[i]}ms`, "--from": `${START - y}px` } as CSSProperties };
  });

  return (
    <svg viewBox="0 0 200 258" className={`vk-stack ${still ? "vk-stack-still" : ""} ${className}`} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-velvet`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" className="vk-stop-deep" />
          <stop offset="0.32" className="vk-stop-lit" />
          <stop offset="0.55" className="vk-stop-mid" />
          <stop offset="1" className="vk-stop-deep" />
        </linearGradient>
      </defs>

      {/* plinth */}
      <ellipse cx={CX} cy={250} rx={74} ry={8} className="vk-shadow" />
      <ellipse cx={CX} cy={244} rx={62} ry={12} className="vk-plinth" />
      <ellipse cx={CX} cy={241} rx={62} ry={11} className="vk-plinth-top" />

      {/* far halves */}
      {bangles.map((b) => (
        <g key={`back-${b.i}`} className={`vk-b vk-glass-${b.kind}`} style={b.style}>
          <path d={back(b.y)} className="vk-far" />
        </g>
      ))}

      {/* the roll */}
      <rect x={66} y={52} width={68} height={190} fill={`url(#${id}-velvet)`} />
      <ellipse cx={CX} cy={52} rx={34} ry={8} className="vk-roll-top" />
      <ellipse cx={CX} cy={52} rx={35} ry={8.6} className="vk-gilt-line" />
      <path d="M 92 46 Q 100 28 108 46 Z" className="vk-finial" />
      <circle cx={CX} cy={30} r={4.2} className="vk-finial" />

      {/* near halves */}
      {bangles.map((b) => (
        <g key={`front-${b.i}`} className={`vk-b vk-glass-${b.kind}`} style={b.style}>
          <path d={front(b.y)} className="vk-rim" />
          <path d={front(b.y)} className="vk-near" />
          <path d={front(b.y - 1.6)} pathLength={100} className="vk-shine" />
          <g transform={`translate(${CX + 30} ${b.y + 7})`}>
            <path d={SPARK} className="vk-spark" />
          </g>
        </g>
      ))}
    </svg>
  );
}
