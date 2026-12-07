"use client";

import { useCountdown } from "../kit/clock";
import { COPY } from "./config";

/**
 * Four numerals set in the book face, units in small sans under them. While
 * the clock is unknown (server render, hydration) the numerals keep their
 * space invisibly and the date line carries the information.
 */
export function Countdown({ target, label, dateText }: { target: string; label: string; dateText?: string }) {
  const state = useCountdown(target);

  if (state.phase === "live" || state.phase === "past") {
    return (
      <div className="flex flex-col items-center gap-2 text-center">
        <p className="by-display text-[clamp(1.8rem,7.6vw,2.4rem)] leading-tight">{state.phase === "live" ? COPY.countdownLive : COPY.countdownPast}</p>
        {dateText ? <p className="by-small text-(--by-ink-soft)">{dateText}</p> : null}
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
      <p className="by-display text-[1.25rem] italic text-(--by-ink-soft)">
        {COPY.countdownUntil} <span className="not-italic text-(--by-ink)">{label}</span>
      </p>
      <div role="timer" aria-label={spoken} className="by-count" data-ready={ahead ? "true" : "false"}>
        {units.map((unit) => (
          <div key={unit.key} className="flex flex-col items-center gap-1">
            <span className="by-display by-num">{String(unit.value).padStart(2, "0")}</span>
            <span className="by-small text-(--by-leaf)">{unit.value === 1 ? unit.words[0] : unit.words[1]}</span>
          </div>
        ))}
      </div>
      {dateText ? <p className="by-small text-(--by-ink-soft)">{dateText}</p> : null}
    </div>
  );
}
