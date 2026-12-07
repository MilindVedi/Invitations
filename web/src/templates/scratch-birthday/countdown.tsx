"use client";

import { useCountdown } from "../kit/clock";
import { COPY } from "./config";

/**
 * Four printed number windows, like the draw number on a ticket. While the
 * clock is unknown (server render, hydration) the windows show dashes and the
 * date line carries the information.
 */
export function Countdown({ target, label, dateText }: { target: string; label: string; dateText?: string }) {
  const state = useCountdown(target);

  if (state.phase === "live" || state.phase === "past") {
    return (
      <div className="flex flex-col items-center gap-2 text-center">
        <p className="sc-display text-[clamp(2rem,9vw,2.6rem)] leading-tight text-(--sc-ink)">
          {state.phase === "live" ? COPY.countdownLive : COPY.countdownPast}
        </p>
        {dateText ? <p className="text-[1rem] text-(--sc-ink-soft)">{dateText}</p> : null}
      </div>
    );
  }

  const ahead = state.phase === "ahead" ? state : null;
  const units = [
    { key: "days", value: ahead?.days, words: COPY.countdownUnits.days },
    { key: "hours", value: ahead?.hours, words: COPY.countdownUnits.hours },
    { key: "minutes", value: ahead?.minutes, words: COPY.countdownUnits.minutes },
    { key: "seconds", value: ahead?.seconds, words: COPY.countdownUnits.seconds },
  ] as const;
  const spoken = ahead ? `${ahead.days} days, ${ahead.hours} hours and ${ahead.minutes} minutes ${COPY.countdownUntil} ${label}` : undefined;

  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <div role="timer" aria-label={spoken} className="sc-windows">
        {units.map((unit) => (
          <div key={unit.key} className="flex flex-col items-center gap-1.5">
            <span className="sc-window sc-display">{unit.value === undefined ? "--" : String(unit.value).padStart(2, "0")}</span>
            <span className="text-[0.9rem] text-(--sc-ink-soft)">{unit.value === 1 ? unit.words[0] : unit.words[1]}</span>
          </div>
        ))}
      </div>
      <p className="text-[1.05rem] text-(--sc-ink-soft)">
        {COPY.countdownUntil} <span className="sc-display text-[1.35rem] text-(--sc-ink)">{label}</span>
        {dateText ? <span className="block text-[1rem]">{dateText}</span> : null}
      </p>
    </div>
  );
}
