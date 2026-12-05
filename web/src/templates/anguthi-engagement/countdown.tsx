"use client";

import { useCountdown } from "../kit/clock";
import { COPY } from "./config";

/**
 * Four hairline numerals between hairline rules, like the size scale in a
 * ring catalogue. While the clock is unknown (server render, hydration) the
 * numerals keep their space invisibly and the date line carries the information.
 */
export function Countdown({ target, label, dateText }: { target: string; label: string; dateText?: string }) {
  const state = useCountdown(target);

  if (state.phase === "live" || state.phase === "past") {
    return (
      <div className="flex flex-col items-center gap-2 text-center">
        <p className="ag-display text-[clamp(2rem,8.5vw,2.75rem)] leading-tight">{state.phase === "live" ? COPY.countdownLive : COPY.countdownPast}</p>
        {dateText ? <p className="text-(--ag-ink-soft)">{dateText}</p> : null}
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
      <p className="text-[1.05rem] text-(--ag-ink-soft)">
        {COPY.countdownUntil} <span className="text-(--ag-ink)">{label}</span>
      </p>
      <div role="timer" aria-label={spoken} className="ag-count" data-ready={ahead ? "true" : "false"}>
        {units.map((unit) => (
          <div key={unit.key} className="ag-count-unit">
            <span className="ag-display ag-num">{String(unit.value).padStart(2, "0")}</span>
            <span className="text-[0.9rem] text-(--ag-ink-soft)">{unit.value === 1 ? unit.words[0] : unit.words[1]}</span>
          </div>
        ))}
      </div>
      {dateText ? <p className="text-[1.02rem] text-(--ag-accent)">{dateText}</p> : null}
    </div>
  );
}
