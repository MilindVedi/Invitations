"use client";

import { useCountdown } from "../kit/clock";
import { COPY } from "./config";

/**
 * Time left, as one line under the wall calendar. Before hydration the clock
 * is unknown, so the numbers show a dash (same layout, nothing jumps).
 */
export function Countdown({ target, label }: { target: string; label: string }) {
  const state = useCountdown(target);

  if (state.phase === "live" || state.phase === "past") {
    return (
      <p className="tr-display text-[1.6rem] leading-tight text-(--tr-kumkum)" role="status">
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

  return (
    <div className="flex flex-col items-center gap-2">
      <p className="flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1" aria-label={ahead ? undefined : COPY.countdownWaiting}>
        {units.map(([unit, value]) => (
          <span key={unit} className="inline-flex items-baseline gap-1.5">
            <span className="tr-display tr-num text-[1.8rem] leading-none text-(--tr-kumkum)">
              {value === undefined ? "–" : unit === "days" ? value : String(value).padStart(2, "0")}
            </span>
            <span className="text-[0.95rem] text-(--tr-ink-soft)">{COPY.countdownUnits[unit][value === 1 ? 0 : 1]}</span>
          </span>
        ))}
      </p>
      <p className="text-[1.06rem] text-(--tr-ink)">
        {COPY.countdownUntil} {label}
      </p>
    </div>
  );
}
