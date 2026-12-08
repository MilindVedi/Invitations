"use client";

import { useCountdown } from "../kit/clock";
import { COPY } from "./config";

/**
 * Four numerals in the sign-board face. While the clock is unknown (server
 * render, hydration) they hold their space invisibly and the date line
 * carries the information.
 */
export function Countdown({ target, label, dateText }: { target: string; label: string; dateText?: string }) {
  const state = useCountdown(target);

  if (state.phase === "live" || state.phase === "past") {
    return (
      <div className="flex flex-col gap-2">
        <p className="nm-display text-[clamp(1.8rem,7vw,2.3rem)] leading-tight text-(--nm-ink)">
          {state.phase === "live" ? COPY.countdownLive : COPY.countdownPast}
        </p>
        {dateText ? <p className="text-(--nm-ink-soft)">{dateText}</p> : null}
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
      <p className="text-[1.1rem] text-(--nm-ink-soft)">
        {COPY.countdownUntil} <span className="nm-display text-[1.25rem] text-(--nm-ink)">{label}</span>
      </p>
      <div role="timer" aria-label={spoken} className="nm-count" data-ready={ahead ? "true" : "false"}>
        {units.map((unit) => (
          <div key={unit.key} className="nm-unit">
            <span className="nm-num">{String(unit.value).padStart(2, "0")}</span>
            <span className="text-[0.95rem] text-(--nm-ink-soft)">{unit.value === 1 ? unit.words[0] : unit.words[1]}</span>
          </div>
        ))}
      </div>
      {dateText ? <p className="text-[1.02rem] text-(--nm-accent)">{dateText}</p> : null}
    </div>
  );
}
