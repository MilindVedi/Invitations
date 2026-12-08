"use client";

import { useCountdown } from "../kit/clock";
import { COPY } from "./config";

/**
 * Days, hours and minutes in printed numerals — no seconds, nothing ticks
 * visibly. While the clock is unknown (server render, hydration) the figures
 * hold their space invisibly and the date line carries the information.
 */
export function Countdown({ target, label, dateText }: { target: string; label: string; dateText?: string }) {
  const state = useCountdown(target);

  if (state.phase === "live" || state.phase === "past") {
    return (
      <div className="flex flex-col items-center gap-2 text-center">
        <p className="ch-hand text-[clamp(1.9rem,8vw,2.4rem)] leading-tight text-(--ch-on)">{state.phase === "live" ? COPY.countdownLive : COPY.countdownPast}</p>
        {dateText ? <p className="text-[1.08rem] text-(--ch-on-soft)">{dateText}</p> : null}
      </div>
    );
  }

  const ahead = state.phase === "ahead" ? state : null;
  const units = [
    { key: "days", value: ahead?.days ?? 0, words: COPY.countdownUnits.days },
    { key: "hours", value: ahead?.hours ?? 0, words: COPY.countdownUnits.hours },
    { key: "minutes", value: ahead?.minutes ?? 0, words: COPY.countdownUnits.minutes },
  ] as const;
  const spoken = ahead ? `${ahead.days} days, ${ahead.hours} hours and ${ahead.minutes} minutes ${COPY.countdownUntil} ${label}` : undefined;

  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <div role="timer" aria-label={spoken} className="ch-count flex items-start justify-center gap-6 sm:gap-10" data-ready={ahead ? "true" : "false"}>
        {units.map((unit) => (
          <div key={unit.key} className="flex min-w-[3ch] flex-col items-center gap-1">
            <span className="ch-print ch-num text-[clamp(2.2rem,11vw,3.2rem)] leading-none text-(--ch-on)">{unit.value}</span>
            <span className="text-[1rem] text-(--ch-on-soft)">{unit.value === 1 ? unit.words[0] : unit.words[1]}</span>
          </div>
        ))}
      </div>
      <p className="text-[1.12rem] text-(--ch-on-soft)">
        {COPY.countdownUntil} <span className="ch-hand text-[1.3rem] text-(--ch-on)">{label}</span>
        {dateText ? <span className="block text-[1.02rem]">{dateText}</span> : null}
      </p>
    </div>
  );
}
