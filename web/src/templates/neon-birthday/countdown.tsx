"use client";

import type { ReactNode } from "react";
import { useCountdown } from "../kit/clock";
import { COPY } from "./config";
import { Standoffs } from "./ornaments";

/**
 * A second, smaller neon on its own backboard: days large, h:m:s small, no
 * boxes. Until the clock is known (server render, hydration) it shows the
 * unlit glass of the same readout, so nothing jumps. A digit that changes
 * re-strikes (a 240ms flicker) — the only motion here.
 */
function Digits({ value, pad }: { value: number; pad: number }) {
  return (
    <>
      {String(value)
        .padStart(pad, "0")
        .split("")
        .map((d, i, all) => (
          <span key={`${all.length - i}-${d}`} className="nn-digit">
            {d}
          </span>
        ))}
    </>
  );
}

function Readout({ days, clock }: { days: ReactNode; clock: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-[0.9rem]">
      <span className="nn-tube nn-tube-b nn-readout-days">
        <span className="nn-glass">{days}</span>
        <span className="nn-light">{days}</span>
      </span>
      <span className="nn-tube nn-tube-a nn-readout-clock">
        <span className="nn-glass">{clock}</span>
        <span className="nn-light">{clock}</span>
      </span>
    </div>
  );
}

export function NeonCountdown({ target, label, whenLine }: { target: string; label: string; whenLine?: string }) {
  const state = useCountdown(target);

  let body: ReactNode;
  let spoken: string | undefined;
  if (state.phase === "live" || state.phase === "past") {
    const words = state.phase === "live" ? COPY.countdownLive : COPY.countdownPast;
    body = (
      <span className="nn-tube nn-tube-a nn-readout-words">
        <span className="nn-glass">{words}</span>
        <span className="nn-light">{words}</span>
      </span>
    );
  } else if (state.phase === "ahead") {
    spoken = `${state.days} ${COPY.countdownDays(state.days)}, ${state.hours} hours and ${state.minutes} minutes until ${label}`;
    body = (
      <Readout
        days={
          <>
            <Digits value={state.days} pad={2} />
            <span className="nn-unit">{COPY.countdownDays(state.days)}</span>
          </>
        }
        clock={
          <>
            <Digits value={state.hours} pad={2} />
            <span className="nn-colon">:</span>
            <Digits value={state.minutes} pad={2} />
            <span className="nn-colon">:</span>
            <Digits value={state.seconds} pad={2} />
          </>
        }
      />
    );
  } else {
    body = (
      <Readout
        days={
          <>
            <span className="nn-digit">0</span>
            <span className="nn-digit">0</span>
            <span className="nn-unit">{COPY.countdownDays(0)}</span>
          </>
        }
        clock="00:00:00"
      />
    );
  }

  const live = state.phase === "live" || state.phase === "past";

  return (
    <div className="flex flex-col items-center text-center">
      {!live ? <p className="text-[1.05rem] text-(--nn-text-soft)">{COPY.countdownLead}</p> : null}
      <div role="timer" aria-label={spoken} className="nn-readout mt-5" data-ready={state.phase !== "waiting"}>
        <Standoffs />
        {body}
      </div>
      <p className="mt-7 text-[1.08rem] font-semibold text-(--nn-text)">{label}</p>
      {whenLine ? <p className="mt-1 text-[1rem] text-(--nn-text-soft)">{whenLine}</p> : null}
    </div>
  );
}
