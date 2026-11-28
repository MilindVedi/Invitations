"use client";

import { useCountdown } from "../kit/clock";
import { COPY } from "./config";

const plural = (n: number, [one, many]: readonly [string, string]) => (n === 1 ? one : many);

/**
 * Unboxed: three numerals in Arima with their words, separated by single
 * pulli. While the clock is unknown (server render, hydration) the numerals
 * are held invisible at a stable width so nothing jumps.
 */
export function Countdown({ target, label, dateText }: { target: string; label: string; dateText?: string }) {
  const state = useCountdown(target);

  if (state.phase === "live" || state.phase === "past") {
    return (
      <div className="flex flex-col items-center gap-3 text-center">
        <p className="kl-display text-[clamp(1.9rem,8vw,2.5rem)] leading-tight kl-thread">{state.phase === "live" ? COPY.countdownLive : COPY.countdownPast}</p>
        {dateText ? <p className="kl-thread-soft">{dateText}</p> : null}
      </div>
    );
  }

  const ahead = state.phase === "ahead" ? state : null;
  const units: [number, readonly [string, string]][] = [
    [ahead?.days ?? 0, COPY.countdownDays],
    [ahead?.hours ?? 0, COPY.countdownHours],
    [ahead?.minutes ?? 0, COPY.countdownMinutes],
  ];
  const spoken = ahead ? units.map(([n, words]) => `${n} ${plural(n, words)}`).join(", ") + ` ${COPY.countdownUntil} ${label}` : undefined;

  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <p className="kl-display text-[1.32rem] font-light kl-thread-soft">
        {COPY.countdownUntil} {label}
      </p>
      <div role="timer" aria-label={spoken} className="kl-count flex items-start justify-center gap-5 sm:gap-9" data-ready={ahead ? "true" : "false"}>
        {units.map(([n, words], i) => (
          <div key={i} className="flex min-w-[4.2rem] flex-col items-center">
              <span className="kl-display text-[clamp(2.7rem,13vw,3.6rem)] font-semibold leading-none tabular-nums kl-zari-text">{String(n).padStart(2, "0")}</span>
            <span className="mt-1.5 text-[0.95rem] kl-thread-soft">{plural(n, words)}</span>
          </div>
        ))}
      </div>
      {dateText ? <p className="text-[1rem] kl-thread-soft">{dateText}</p> : null}
    </div>
  );
}
