"use client";

import { Fragment } from "react";
import { useCountdown } from "../kit/clock";
import { COPY } from "./config";
import { Lozenge } from "./ornaments";

/**
 * One line of heavy numerals on the deep band, units separated by darned
 * lozenges. While the clock is unknown (server render, hydration) the numerals
 * hold their space invisibly and the date line carries the information.
 */
export function Countdown({ target, label, dateText }: { target: string; label: string; dateText?: string }) {
  const state = useCountdown(target);

  if (state.phase === "live" || state.phase === "past") {
    return (
      <div className="flex flex-col items-center gap-3 text-center">
        <p className="pk-display text-[clamp(1.9rem,8vw,2.5rem)] leading-tight text-(--pk-ink)">
          {state.phase === "live" ? COPY.countdownLive : COPY.countdownPast}
        </p>
        {dateText ? <p className="text-[1.05rem] text-(--pk-ink-soft)">{dateText}</p> : null}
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
      <p className="text-[1.12rem] text-(--pk-ink-soft)">
        {COPY.countdownUntil} <span className="pk-display text-[1.3rem] text-(--pk-ink)">{label}</span>
      </p>
      <div role="timer" aria-label={spoken} className="pk-count flex items-start justify-center gap-2.5 sm:gap-5" data-ready={ahead ? "true" : "false"}>
        {units.map((unit, i) => (
          <Fragment key={unit.key}>
            {i > 0 ? <Lozenge size={11} className="mt-[1.15rem] shrink-0 sm:mt-6" /> : null}
            <div className="flex min-w-[3.6ch] flex-col items-center gap-1">
              <span className="pk-display pk-num text-[clamp(2.4rem,12vw,3.8rem)] leading-none text-(--pk-ink)">
                {String(unit.value).padStart(2, "0")}
              </span>
              <span className="text-[0.95rem] text-(--pk-gold)">{unit.value === 1 ? unit.words[0] : unit.words[1]}</span>
            </div>
          </Fragment>
        ))}
      </div>
      {dateText ? <p className="text-[1.05rem] text-(--pk-ink-soft)">{dateText}</p> : null}
    </div>
  );
}
