"use client";

import type { CSSProperties, ReactNode } from "react";
import { useCountdown } from "../kit/clock";
import { COPY } from "./config";

/**
 * The film leader: a circle, a cross-hair, and the days left in the middle.
 * The wedge is the current minute running out — it steps once a second, never
 * animates on its own. During hydration the numbers are held invisible at the
 * same size, so nothing jumps.
 */
export function Leader({ target, label, dateText }: { target: string; label: string; dateText?: string }) {
  const state = useCountdown(target);
  const u = COPY.countdownUnits;

  if (state.phase === "live" || state.phase === "past") {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <LeaderDial sweep={state.phase === "live" ? 360 : 0}>
          <span className="ss-display text-[2.6rem] text-(--ss-brass-light)">{state.phase === "live" ? "●" : "✦"}</span>
        </LeaderDial>
        <p className="ss-display mt-4 max-w-[18ch] text-[1.7rem] leading-tight text-(--ss-cream)">
          {state.phase === "live" ? COPY.countdownLive : COPY.countdownPast}
        </p>
      </div>
    );
  }

  const ahead = state.phase === "ahead" ? state : null;
  const big = ahead ? (ahead.days > 0 ? ahead.days : ahead.hours) : 0;
  const bigUnit = ahead && ahead.days === 0 ? u.hours : big === 1 ? u.day : u.days;
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div className="flex flex-col items-center text-center">
      <LeaderDial sweep={ahead ? ((60 - ahead.seconds) / 60) * 360 : 0}>
        <span className={`flex flex-col items-center ${ahead ? "" : "opacity-0"}`}>
          <span className="ss-display text-[4.2rem] leading-none text-(--ss-cream) tabular-nums">{big}</span>
          <span className="mt-1 text-[1rem] italic text-(--ss-brass-light)">{bigUnit}</span>
        </span>
      </LeaderDial>
      <p className={`mt-7 text-[1.06rem] tabular-nums text-(--ss-cream) ${ahead ? "" : "opacity-0"}`} aria-live="off">
        {ahead && ahead.days > 0 ? `${pad(ahead.hours)} ${u.hours}  ` : ""}
        {ahead ? `${pad(ahead.minutes)} ${u.minutes}  ${pad(ahead.seconds)} ${u.seconds}` : `00 ${u.minutes}  00 ${u.seconds}`}
      </p>
      <p className="mt-3 text-[1.06rem] italic text-(--ss-cream-soft)">
        {COPY.countdownUntil} {label}
      </p>
      {dateText ? <p className="mt-1 text-[1rem] text-(--ss-brass-light)">{dateText}</p> : null}
    </div>
  );
}

function LeaderDial({ sweep, children }: { sweep: number; children: ReactNode }) {
  return (
    <div className="ss-leader" style={{ "--ss-sweep": `${sweep}deg` } as CSSProperties}>
      <span className="ss-leader-wedge" aria-hidden="true" />
      <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <circle cx="100" cy="100" r="96" fill="none" stroke="var(--ss-cream)" strokeOpacity="0.55" strokeWidth="1.2" />
        <circle cx="100" cy="100" r="78" fill="none" stroke="var(--ss-cream)" strokeOpacity="0.35" strokeWidth="1" />
        <line x1="100" y1="0" x2="100" y2="200" stroke="var(--ss-cream)" strokeOpacity="0.22" strokeWidth="1" />
        <line x1="0" y1="100" x2="200" y2="100" stroke="var(--ss-cream)" strokeOpacity="0.22" strokeWidth="1" />
      </svg>
      <div className="relative grid h-full w-full place-items-center">{children}</div>
    </div>
  );
}
