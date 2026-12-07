"use client";

import { Fragment } from "react";
import { useCountdown } from "../kit/clock";
import { COPY } from "./config";

/**
 * One line of Fell numerals, units marked by small star points. While the
 * clock is unknown (server render, hydration) the numerals hold their space
 * invisibly and the date line carries the information.
 */
export function Countdown({ target, label, dateText }: { target: string; label: string; dateText?: string }) {
  const state = useCountdown(target);

  if (state.phase === "live" || state.phase === "past") {
    return (
      <div className="flex flex-col items-center gap-3 text-center">
        <p className="ta-display text-[clamp(1.9rem,8vw,2.5rem)] leading-tight text-(--ta-ink)">
          {state.phase === "live" ? COPY.countdownLive : COPY.countdownPast}
        </p>
        {dateText ? <p className="text-[1.05rem] text-(--ta-ink-soft)">{dateText}</p> : null}
      </div>
    );
  }

  const ahead = state.phase === "ahead" ? state : null;
  const units = [
    { key: "days", value: ahead?.days ?? 0, words: COPY.countdownUnits.days },
    { key: "hours", value: ahead?.hours ?? 0, words: COPY.countdownUnits.hours },
    { key: "minutes", value: ahead?.minutes ?? 0, words: COPY.countdownUnits.minutes },
    { key: "seconds", value: ahead?.seconds ?? 0, words: COPY.countdownUnits.seconds },
  ] as const;
  const spoken = ahead ? `${ahead.days} days, ${ahead.hours} hours and ${ahead.minutes} minutes ${COPY.countdownUntil} ${label}` : undefined;

  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <p className="text-[1.1rem] text-(--ta-ink-soft)">
        {COPY.countdownUntil} <span className="ta-display text-[1.35rem] text-(--ta-ink)">{label}</span>
      </p>
      <div role="timer" aria-label={spoken} className="ta-count flex items-start justify-center gap-2 sm:gap-5" data-ready={ahead ? "true" : "false"}>
        {units.map((unit, i) => (
          <Fragment key={unit.key}>
            {i > 0 ? (
              <svg viewBox="-6 -6 12 12" aria-hidden="true" className="ta-count-star mt-[1.05rem] shrink-0 sm:mt-6">
                <path d="M0 -6L1.2 -1.2L6 0L1.2 1.2L0 6L-1.2 1.2L-6 0L-1.2 -1.2Z" />
              </svg>
            ) : null}
            <div className="flex min-w-[3.4ch] flex-col items-center gap-1">
              <span className="ta-display ta-num text-[clamp(2.4rem,12vw,3.6rem)] leading-none text-(--ta-ink)">
                {String(unit.value).padStart(2, "0")}
              </span>
              <span className="ta-display text-[1rem] italic text-(--ta-ink-soft)">{unit.value === 1 ? unit.words[0] : unit.words[1]}</span>
            </div>
          </Fragment>
        ))}
      </div>
      {dateText ? <p className="text-[1.05rem] text-(--ta-ink-soft)">{dateText}</p> : null}
    </div>
  );
}
