"use client";

import { useCountdown } from "../kit/clock";
import { COPY } from "./config";

/**
 * Four numerals in Gloock, each standing on a short dimension line. While the
 * clock is unknown (server render, hydration) the numerals keep their space
 * invisibly and the date line carries the information.
 */
export function Countdown({ target, label, dateText }: { target: string; label: string; dateText?: string }) {
  const state = useCountdown(target);

  if (state.phase === "live" || state.phase === "past") {
    return (
      <div className="flex flex-col gap-2">
        <p className="nk-display text-[clamp(1.9rem,8vw,2.5rem)] leading-tight">{state.phase === "live" ? COPY.countdownLive : COPY.countdownPast}</p>
        {dateText ? <p className="text-(--nk-ink-soft)">{dateText}</p> : null}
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
      <div role="timer" aria-label={spoken} className="nk-count" data-ready={ahead ? "true" : "false"}>
        {units.map((unit) => (
          <div key={unit.key} className="nk-count-unit">
            <span className="nk-display nk-num">{String(unit.value).padStart(2, "0")}</span>
            <span className="nk-dim" aria-hidden="true" />
            <span className="nk-note text-[0.98rem] text-(--nk-ink-soft)">{unit.value === 1 ? unit.words[0] : unit.words[1]}</span>
          </div>
        ))}
      </div>
      <p className="text-[1.05rem] text-(--nk-ink-soft)">
        {COPY.countdownUntil} <span className="text-(--nk-ink)">{label}</span>
        {dateText ? <span className="block text-(--nk-accent)">{dateText}</span> : null}
      </p>
    </div>
  );
}
