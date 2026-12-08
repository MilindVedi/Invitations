"use client";

import { useCountdown } from "../kit/clock";
import { COPY } from "./config";

/**
 * Four block-printed numerals, nothing else. While the clock is unknown
 * (server render, hydration) the numerals keep their space invisibly and the
 * date line carries the information.
 */
export function Countdown({ target, label, dateText }: { target: string; label: string; dateText?: string }) {
  const state = useCountdown(target);

  if (state.phase === "live" || state.phase === "past") {
    return (
      <div className="flex flex-col gap-2">
        <p className="cl-display text-[clamp(1.9rem,8vw,2.6rem)] leading-tight">{state.phase === "live" ? COPY.countdownLive : COPY.countdownPast}</p>
        {dateText ? <p className="text-(--cl-ink-soft)">{dateText}</p> : null}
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
    <div className="flex flex-col gap-5">
      <div role="timer" aria-label={spoken} className="cl-count" data-ready={ahead ? "true" : "false"}>
        {units.map((unit) => (
          <div key={unit.key} className="flex flex-col gap-1">
            <span className="cl-display cl-num">{String(unit.value).padStart(2, "0")}</span>
            <span className="text-[0.92rem] text-(--cl-ink-soft)">{unit.value === 1 ? unit.words[0] : unit.words[1]}</span>
          </div>
        ))}
      </div>
      <p className="text-[1.05rem] text-(--cl-ink-soft)">
        {COPY.countdownUntil} <span className="text-(--cl-ink)">{label}</span>
        {dateText ? <span className="block text-(--cl-accent)">{dateText}</span> : null}
      </p>
    </div>
  );
}
