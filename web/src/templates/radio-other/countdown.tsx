"use client";

import { useCountdown } from "../kit/clock";
import { COPY } from "./config";

/**
 * "On air in" — days, hours and minutes printed like the wavelengths on the
 * dial, with no seconds ticking (the page stays quiet). While the clock is
 * unknown (server render, hydration) the figures keep their space invisibly.
 */
export function Countdown({ target, label, dateText }: { target: string; label: string; dateText?: string }) {
  const state = useCountdown(target);

  if (state.phase === "live" || state.phase === "past") {
    return (
      <div className="flex flex-col gap-2">
        <p className="rd-display text-[clamp(2rem,8vw,2.8rem)] leading-[1.08] text-(--rd-text)">
          {state.phase === "live" ? COPY.countdownLive : COPY.countdownPast}
        </p>
        {dateText ? <p className="text-[1.04rem] text-(--rd-text-soft)">{dateText}</p> : null}
      </div>
    );
  }

  const ahead = state.phase === "ahead" ? state : null;
  const units = [
    { key: "days", value: ahead?.days ?? 0, words: COPY.countdownUnits.days },
    { key: "hours", value: ahead?.hours ?? 0, words: COPY.countdownUnits.hours },
    { key: "minutes", value: ahead?.minutes ?? 0, words: COPY.countdownUnits.minutes },
  ] as const;
  const spoken = ahead ? `${ahead.days} days, ${ahead.hours} hours and ${ahead.minutes} minutes until ${label}` : undefined;

  return (
    <div className="flex flex-col gap-5">
      <p className="text-[1.06rem] text-(--rd-text-soft)">
        {COPY.countdownUntil} <span className="rd-display text-(--rd-text)">{label}</span>
      </p>
      <div role="timer" aria-label={spoken} className="rd-count" data-ready={ahead ? "" : undefined}>
        {units.map((unit) => (
          <div key={unit.key} className="rd-count-unit">
            <span className="rd-display rd-count-num">{String(unit.value).padStart(2, "0")}</span>
            <span className="text-[0.95rem] text-(--rd-text-soft)">{unit.value === 1 ? unit.words[0] : unit.words[1]}</span>
          </div>
        ))}
      </div>
      {dateText ? <p className="text-[1.04rem] text-(--rd-text-soft)">{dateText}</p> : null}
    </div>
  );
}
