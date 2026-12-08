"use client";

import { useCountdown } from "../kit/clock";
import { COPY } from "./config";

/**
 * Time left, as one quiet line of numerals on the deeper band. Before
 * hydration the clock is unknown, so the numbers show a dash in the same
 * space (nothing jumps).
 */
export function Countdown({ target, label }: { target: string; label: string }) {
  const state = useCountdown(target);

  if (state.phase === "live" || state.phase === "past") {
    return (
      <p className="ck-display text-[clamp(1.7rem,7vw,2.2rem)] leading-tight text-(--ck-ink)" role="status">
        {state.phase === "live" ? COPY.countdownLive : COPY.countdownPast}
      </p>
    );
  }

  const ahead = state.phase === "ahead" ? state : null;
  const units = [
    ["days", ahead?.days],
    ["hours", ahead?.hours],
    ["minutes", ahead?.minutes],
    ["seconds", ahead?.seconds],
  ] as const;
  const spoken = ahead ? `${ahead.days} days, ${ahead.hours} hours and ${ahead.minutes} minutes ${COPY.countdownUntil} ${label}` : COPY.countdownWaiting;

  return (
    <div className="flex flex-col gap-4">
      <div role="timer" aria-label={spoken} className="flex flex-wrap items-end gap-x-6 gap-y-3">
        {units.map(([unit, value]) => (
          <div key={unit} className="flex flex-col" aria-hidden="true">
            <span className="ck-display ck-num text-[clamp(2.6rem,12vw,3.6rem)] leading-none text-(--ck-ink)">
              {value === undefined ? "–" : unit === "days" ? value : String(value).padStart(2, "0")}
            </span>
            <span className="mt-1 text-[0.98rem] text-(--ck-ink-soft)">{COPY.countdownUnits[unit][value === 1 ? 0 : 1]}</span>
          </div>
        ))}
      </div>
      <p className="text-[1.08rem] text-(--ck-ink)">
        {COPY.countdownUntil} <span className="text-(--ck-accent) font-semibold">{label}</span>
      </p>
    </div>
  );
}
