"use client";

import { useCountdown } from "../kit/clock";
import { COPY } from "./config";

/**
 * One large printed figure and a quiet line — days, or hours on the last day.
 * It changes once a minute at most: nothing ticks (DESIGN.md).
 */
export function Countdown({ target, label, dateText }: { target: string; label: string; dateText?: string }) {
  const state = useCountdown(target);
  const plural = (n: number, [one, many]: readonly [string, string]) => (n === 1 ? one : many);

  if (state.phase === "live" || state.phase === "past") {
    return <p className="tk-h2">{state.phase === "live" ? COPY.countdownLive : COPY.countdownPast}</p>;
  }

  let figure = "";
  let unit = "";
  let rest = "";
  if (state.phase === "ahead") {
    if (state.days > 0) {
      figure = String(state.days);
      unit = plural(state.days, COPY.countdownUnits.days);
      rest = state.hours > 0 ? `${COPY.countdownAnd} ${state.hours} ${state.hours === 1 ? "hour" : "hours"}` : "";
    } else if (state.hours > 0) {
      figure = String(state.hours);
      unit = plural(state.hours, COPY.countdownUnits.hours);
      rest = state.minutes > 0 ? `${COPY.countdownAnd} ${state.minutes} ${state.minutes === 1 ? "minute" : "minutes"}` : "";
    } else {
      figure = String(Math.max(1, state.minutes));
      unit = plural(Math.max(1, state.minutes), COPY.countdownUnits.minutes);
    }
  }

  return (
    <div>
      <div className="flex items-end gap-4">
        {/* While the clock is unknown (server render, hydration) the figure keeps its space but stays blank. */}
        <span className="tk-figure" aria-hidden={state.phase === "waiting"}>
          {state.phase === "waiting" ? <span className="invisible">00</span> : figure}
        </span>
        <p className="pb-[0.35rem] text-[1.6rem] font-semibold leading-tight text-(--tk-text)">{state.phase === "waiting" ? " " : unit}</p>
      </div>
      <p className="mt-4 max-w-[34ch] text-[1.06rem] leading-relaxed text-(--tk-text-soft)">
        {rest ? `${rest}, ` : ""}
        {COPY.countdownUntil} {label}
        {dateText ? ` ${COPY.countdownOn} ${dateText}` : ""}
      </p>
    </div>
  );
}
