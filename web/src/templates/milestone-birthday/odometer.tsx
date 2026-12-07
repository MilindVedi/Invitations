"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { COPY, TIMING } from "./config";
import type { CounterPlan } from "./model";

/**
 * The one bold thing: a brass year-counter. Four drums, like the counter on
 * an old meter, roll from the year the honoree was born to this one — a real
 * odometer, so the units drum turns fastest and each drum to its left steps
 * over only as the one beside it passes 9 → 0. It slows as it arrives, then
 * the age and the name settle beneath it (milestone.css, keyed off the stage).
 *
 * Stage, published as data-ms-stage on the hero:
 *   "waiting"  first paint (server too): the drums show the birth year.
 *   "rolling"  the drums turn (Web Animations, transform only).
 *   "arrived"  the year is reached; the age, name and details fade in.
 *   "done"     final, nothing moving. skipIntro and the skip button land here.
 *
 * Reduced motion: no roll — the drums cross-fade straight to the year and the
 * words fade in without moving (CSS). Markup never changes for it.
 */

type Stage = "waiting" | "rolling" | "arrived" | "done";

interface Wheel {
  /** The digits printed round the drum, in the order they pass the window. */
  cells: number[];
  /** Window offset (in cells) at time t ∈ [0, 1] of the roll. */
  at: (t: number) => number;
}

/** Slow to start, quick through the middle decades, slowing for a long while as it arrives. */
const roll = (t: number) => 1 - Math.pow(1 - Math.pow(t, 1.25), 2.8);
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

function wheelsFor(plan: CounterPlan): Wheel[] {
  // Thousands, hundreds, tens, units — left to right as they're drawn.
  return [3, 2, 1, 0].map((k) => {
    const unit = 10 ** k;
    if (plan.mode === "roll") {
      const base = Math.floor(plan.from / unit);
      const end = Math.floor(plan.to / unit);
      // A drum's position for a (continuous) year v: whole steps, plus the carry
      // while the drum to its right turns from 9 to 0.
      const position = (v: number) => (k === 0 ? v : Math.floor(v / unit) + Math.min(1, Math.max(0, (v % unit) - (unit - 1))));
      return {
        cells: range(base, end).map((n) => n % 10),
        at: (t) => position(plan.from + (plan.to - plan.from) * roll(t)) - base,
      };
    }
    // Reset: every drum spins up from 0; the left ones stop first.
    const digit = Math.floor(plan.to / unit) % 10;
    const turns = [1, 1, 2, 3][3 - k];
    const total = turns * 10 + digit;
    const share = [0.55, 0.7, 0.85, 1][3 - k];
    return { cells: range(0, total).map((n) => n % 10), at: (t) => total * roll(Math.min(1, t / share)) };
  });
}

function rollDuration(plan: CounterPlan): number {
  const years = plan.mode === "roll" ? plan.to - plan.from : 40;
  return Math.round(Math.min(TIMING.rollMax, Math.max(TIMING.rollMin, 1500 + years * TIMING.rollPerYear)));
}

export function Overture({
  plan,
  intro,
  label,
  className,
  top,
  children,
}: {
  plan: CounterPlan;
  /** False for skipIntro (and the editor's live preview): start at "done". */
  intro: boolean;
  label: string;
  className: string;
  /** Above the counter — the invocation. */
  top?: ReactNode;
  children: ReactNode;
}) {
  const [stage, setStage] = useState<Stage>("waiting");
  const current: Stage = intro ? stage : "done";
  const strips = useRef<(HTMLSpanElement | null)[]>([]);
  const running = useRef<Animation[]>([]);
  const wheels = wheelsFor(plan);
  const planKey = `${plan.mode}-${plan.from}-${plan.to}`;

  const stop = useCallback(() => {
    running.current.forEach((a) => a.cancel());
    running.current = [];
  }, []);

  useEffect(() => {
    if (!intro) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cancelled = false;
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));

    if (reduce) {
      later(() => setStage("arrived"), 250);
      later(() => setStage("done"), 250 + TIMING.settle);
    } else {
      later(() => {
        if (cancelled) return;
        const duration = rollDuration(plan);
        const plans = wheelsFor(plan);
        const steps = 180;
        running.current = strips.current.flatMap((strip, i) => {
          const cell = strip?.firstElementChild?.getBoundingClientRect().height ?? 0;
          if (!strip || !cell || typeof strip.animate !== "function") return [];
          const keyframes = range(0, steps).map((s) => ({
            transform: `translate3d(0, ${(-plans[i].at(s / steps) * cell).toFixed(2)}px, 0)`,
            offset: s / steps,
          }));
          return [strip.animate(keyframes, { duration, easing: "linear", fill: "forwards" })];
        });
        setStage("rolling");
        later(() => setStage((s) => (s === "rolling" ? "arrived" : s)), duration + 120);
        later(() => setStage((s) => (s === "arrived" ? "done" : s)), duration + 120 + TIMING.settle);
      }, TIMING.hold);
    }
    return () => {
      cancelled = true;
      timers.forEach((t) => window.clearTimeout(t));
      stop();
    };
    // The roll plays once per page view; the live preview (which re-renders on every keystroke) never has an intro.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intro, planKey, stop]);

  // Once the drums are parked by CSS at the final year, drop the animations that held them there.
  useEffect(() => {
    if (current === "arrived" || current === "done") stop();
  }, [current, stop]);

  return (
    <header className={className} data-ms-stage={current} data-ms-mode={plan.mode}>
      <noscript>
        <style>{`[data-ms-stage] .ms-strip{transform:translate3d(0,calc(var(--to)*-1*var(--ms-cell)),0)!important;opacity:1!important}[data-ms-stage] .ms-after{opacity:1!important;transform:none!important}.ms-skip{display:none!important}`}</style>
      </noscript>
      {top}
      <div className="ms-counter" role="img" aria-label={label}>
        <span className="ms-screw" aria-hidden="true" />
        <span className="ms-windows" aria-hidden="true">
          {wheels.map((wheel, i) => (
            <span key={`${planKey}-${i}`} className="ms-window">
              <span
                ref={(el) => {
                  strips.current[i] = el;
                }}
                className="ms-strip"
                style={{ "--to": wheel.cells.length - 1 } as CSSProperties}
              >
                {wheel.cells.map((digit, c) => (
                  <span key={c} className="ms-cell">
                    {digit}
                  </span>
                ))}
              </span>
            </span>
          ))}
        </span>
        <span className="ms-screw" aria-hidden="true" />
      </div>
      {children}
      {current === "waiting" || current === "rolling" ? (
        <button type="button" data-wm-open className="ms-skip" onClick={() => setStage("done")} aria-label={COPY.skip} />
      ) : null}
    </header>
  );
}
