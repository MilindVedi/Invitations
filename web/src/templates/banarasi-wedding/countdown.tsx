"use client";

import { Fragment } from "react";
import { useCountdown } from "../kit/clock";
import { COPY } from "./config";

/**
 * One line of numerals on the brocade band, units parted by zari picks. While
 * the clock is unknown (server render, hydration) the numerals hold their
 * space invisibly and the date line carries the information.
 */
export function Countdown({ target, label, dateText }: { target: string; label: string; dateText?: string }) {
  const state = useCountdown(target);

  if (state.phase === "live" || state.phase === "past") {
    return (
      <div className="flex flex-col items-center gap-3 text-center">
        <p className="bn-display text-[clamp(1.9rem,8vw,2.5rem)] leading-tight text-(--bn-ink)">
          {state.phase === "live" ? COPY.countdownLive : COPY.countdownPast}
        </p>
        {dateText ? <p className="text-[1.1rem] text-(--bn-ink-soft)">{dateText}</p> : null}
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
    <div className="bn-count-card flex flex-col items-center gap-5 text-center">
      <p className="text-[1.15rem] text-(--bn-ink-soft)">
        {COPY.countdownUntil} <span className="bn-display text-[1.3rem] text-(--bn-ink)">{label}</span>
      </p>
      <div role="timer" aria-label={spoken} className="bn-count flex items-start justify-center gap-2 sm:gap-5" data-ready={ahead ? "true" : "false"}>
        {units.map((unit, i) => (
          <Fragment key={unit.key}>
            {i > 0 ? <span className="bn-count-pick mt-[1.1rem] sm:mt-6" aria-hidden="true" /> : null}
            <div className="flex min-w-[3.4ch] flex-col items-center gap-1">
              <span className="bn-display bn-num text-[clamp(2.3rem,11vw,3.6rem)] leading-none">{String(unit.value).padStart(2, "0")}</span>
              <span className="text-[1rem] text-(--bn-ink-soft)">{unit.value === 1 ? unit.words[0] : unit.words[1]}</span>
            </div>
          </Fragment>
        ))}
      </div>
      {dateText ? <p className="text-[1.1rem] text-(--bn-ink-soft)">{dateText}</p> : null}
    </div>
  );
}
