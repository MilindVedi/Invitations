"use client";

import { Fragment } from "react";
import { useCountdown } from "../kit/clock";
import { COPY } from "./config";

/**
 * Four numerals on the deep band, units separated by single tied dots. While
 * the clock is unknown (server render, hydration) the numerals hold their
 * space invisibly and the date line carries the information.
 */
export function Countdown({ target, label, dateText }: { target: string; label: string; dateText?: string }) {
  const state = useCountdown(target);

  if (state.phase === "live" || state.phase === "past") {
    return (
      <div className="flex flex-col items-center gap-3 text-center">
        <p className="bd-display text-[clamp(1.9rem,8vw,2.5rem)] leading-tight">{state.phase === "live" ? COPY.countdownLive : COPY.countdownPast}</p>
        {dateText ? <p className="text-(--bd-paper-soft)">{dateText}</p> : null}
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
    <div className="flex flex-col items-center gap-6 text-center">
      <p className="text-[1.1rem] text-(--bd-paper-soft)">
        {COPY.countdownUntil} <span className="bd-display text-[1.35rem] text-(--bd-paper)">{label}</span>
      </p>
      <div role="timer" aria-label={spoken} className="bd-count" data-ready={ahead ? "true" : "false"}>
        {units.map((unit, i) => (
          <Fragment key={unit.key}>
            {i > 0 ? <span className="bd-count-dot" aria-hidden="true" /> : null}
            <div className="flex min-w-[3.4ch] flex-col items-center gap-1">
              <span className="bd-display bd-num">{String(unit.value).padStart(2, "0")}</span>
              <span className="text-[0.95rem] text-(--bd-accent)">{unit.value === 1 ? unit.words[0] : unit.words[1]}</span>
            </div>
          </Fragment>
        ))}
      </div>
      {dateText ? <p className="text-(--bd-paper-soft)">{dateText}</p> : null}
    </div>
  );
}
