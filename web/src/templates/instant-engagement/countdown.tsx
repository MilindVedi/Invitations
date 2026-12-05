"use client";

import { useCountdown } from "../kit/clock";
import { COPY } from "./config";

/**
 * Four chunky numbers with handwritten units. While the clock is unknown
 * (server render, hydration) the numbers keep their space invisibly and the
 * date line carries the information.
 */
export function Countdown({ target, label, dateText }: { target: string; label: string; dateText?: string }) {
  const state = useCountdown(target);

  if (state.phase === "live" || state.phase === "past") {
    return (
      <div className="flex flex-col items-center gap-2 text-center">
        <p className="in-hand text-[clamp(2rem,9vw,2.8rem)] leading-tight text-(--in-ink)">{state.phase === "live" ? COPY.countdownLive : COPY.countdownPast}</p>
        {dateText ? <p className="text-(--in-ink-soft)">{dateText}</p> : null}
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
    <div className="flex flex-col items-center gap-4 text-center">
      <div role="timer" aria-label={spoken} className="in-count" data-ready={ahead ? "true" : "false"}>
        {units.map((unit) => (
          <div key={unit.key} className="flex flex-col items-center">
            <span className="in-num">{String(unit.value).padStart(2, "0")}</span>
            <span className="in-hand text-[1.1rem] leading-none text-(--in-ink-soft)">{unit.value === 1 ? unit.words[0] : unit.words[1]}</span>
          </div>
        ))}
      </div>
      <p className="text-[1.05rem] text-(--in-ink-soft)">
        {COPY.countdownUntil} <span className="font-semibold text-(--in-ink)">{label}</span>
        {dateText ? <span className="block text-(--in-accent-text)">{dateText}</span> : null}
      </p>
    </div>
  );
}
