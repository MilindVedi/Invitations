"use client";

import { Fragment } from "react";
import { useCountdown } from "../kit/clock";
import { COPY } from "./config";
import { Star8 } from "./ornaments";

/**
 * Four numerals in a row, each pair separated by a small star. While the
 * clock is unknown (server render, hydration) the numerals hold their space
 * invisibly and the date line carries the information.
 */
export function Countdown({ target, label, dateText }: { target: string; label: string; dateText?: string }) {
  const state = useCountdown(target);

  if (state.phase === "live" || state.phase === "past") {
    return (
      <div className="flex flex-col items-center gap-3 text-center">
        <p className="nr-display text-[clamp(1.7rem,7vw,2.3rem)] leading-tight text-(--nr-ink)">
          {state.phase === "live" ? COPY.countdownLive : COPY.countdownPast}
        </p>
        {dateText ? <p className="text-[1.1rem] text-(--nr-ink-soft)">{dateText}</p> : null}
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
      <p className="text-[1.2rem] text-(--nr-ink-soft)">
        {COPY.countdownUntil} <span className="nr-display text-[1.3rem] text-(--nr-ink)">{label}</span>
      </p>
      <div role="timer" aria-label={spoken} className="nr-count flex items-start justify-center gap-2 sm:gap-5" data-ready={ahead ? "true" : "false"}>
        {units.map((unit, i) => (
          <Fragment key={unit.key}>
            {i > 0 ? <Star8 size={10} className="nr-count-star mt-[1.2rem] shrink-0 sm:mt-7" /> : null}
            <div className="flex min-w-[3.4ch] flex-col items-center gap-1.5">
              <span className="nr-display nr-num text-[clamp(2.3rem,11vw,3.6rem)] leading-none text-(--nr-ink)">{String(unit.value).padStart(2, "0")}</span>
              <span className="text-[1rem] text-(--nr-metal)">{unit.value === 1 ? unit.words[0] : unit.words[1]}</span>
            </div>
          </Fragment>
        ))}
      </div>
      {dateText ? <p className="text-[1.1rem] text-(--nr-ink-soft)">{dateText}</p> : null}
    </div>
  );
}
