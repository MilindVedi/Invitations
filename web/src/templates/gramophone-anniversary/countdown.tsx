"use client";

import { useCountdown } from "../kit/clock";
import { COPY } from "./config";

/**
 * Time left, set like the running times on a sleeve: big numerals, small
 * units. While the clock is unknown (server render, hydration) the numerals
 * hold their space invisibly and the date line carries the information.
 */
export function Countdown({ target, label, dateText }: { target: string; label: string; dateText?: string }) {
  const state = useCountdown(target);

  if (state.phase === "live" || state.phase === "past") {
    return (
      <div className="flex flex-col gap-2">
        <p className="gm-display text-[clamp(2rem,8.5vw,2.6rem)] leading-tight text-(--gm-accent)">
          {state.phase === "live" ? COPY.countdownLive : COPY.countdownPast}
        </p>
        {dateText ? <p className="text-[1.05rem] text-(--gm-ink-soft)">{dateText}</p> : null}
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
  const spoken = ahead ? `${ahead.days} days, ${ahead.hours} hours and ${ahead.minutes} minutes until ${label}` : undefined;

  return (
    <div className="flex flex-col gap-5">
      <p className="text-[1.1rem] italic text-(--gm-ink-soft)">
        {COPY.countdownUntil} <span className="gm-display not-italic text-(--gm-ink)">{label}</span>
      </p>
      <div role="timer" aria-label={spoken} className="gm-count" data-ready={ahead ? "true" : "false"}>
        {units.map((unit) => (
          <div key={unit.key} className="gm-count-unit">
            <span className="gm-display gm-num">{String(unit.value).padStart(2, "0")}</span>
            <span className="text-[0.95rem] italic text-(--gm-ink-soft)">{unit.value === 1 ? unit.words[0] : unit.words[1]}</span>
          </div>
        ))}
      </div>
      {dateText ? <p className="text-[1.05rem] text-(--gm-ink-soft)">{dateText}</p> : null}
    </div>
  );
}
