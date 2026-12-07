"use client";

import { useCountdown } from "../kit/clock";
import { COPY } from "./config";

/**
 * The same drum windows as the year-counter, small and still: days, hours,
 * minutes and seconds simply change in place. While the clock is unknown
 * (server render, hydration) the figures hold their space invisibly.
 */
export function Countdown({ target, label, dateText }: { target: string; label: string; dateText?: string }) {
  const state = useCountdown(target);

  if (state.phase === "live" || state.phase === "past") {
    return (
      <div className="flex flex-col items-center gap-2 text-center">
        <p className="ms-display text-[clamp(1.8rem,7.5vw,2.4rem)] leading-tight text-(--ms-ink)">
          {state.phase === "live" ? COPY.countdownLive : COPY.countdownPast}
        </p>
        {dateText ? <p className="text-(--ms-ink-soft)">{dateText}</p> : null}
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
  const spoken = ahead ? `${ahead.days} days, ${ahead.hours} hours and ${ahead.minutes} minutes until the ${label}` : undefined;

  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <p className="text-[1.1rem] text-(--ms-ink-soft)">
        {COPY.countdownUntil} <span className="ms-display text-[1.35rem] text-(--ms-ink)">{label}</span>
      </p>
      <div role="timer" aria-label={spoken} className="ms-count" data-ready={ahead ? "true" : "false"}>
        {units.map((unit) => (
          <div key={unit.key} className="flex flex-col items-center gap-2">
            <span className="ms-mini-window">
              <span className="ms-mini-figure">{String(unit.value).padStart(2, "0")}</span>
            </span>
            <span className="text-[0.95rem] text-(--ms-accent)">{unit.value === 1 ? unit.words[0] : unit.words[1]}</span>
          </div>
        ))}
      </div>
      {dateText ? <p className="text-(--ms-ink-soft)">{dateText}</p> : null}
    </div>
  );
}
