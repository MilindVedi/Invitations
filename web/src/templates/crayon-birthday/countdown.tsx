"use client";

import { useCountdown } from "../kit/clock";
import { COPY } from "./config";
import { Scribble } from "./marks";

/**
 * Days, hours, minutes, seconds — each number sits on its own patch of
 * crayon colouring-in, as if a child had filled in a box for every one.
 * While the clock is unknown (server render, hydration) the numbers hold
 * their space invisibly and the date line carries the information.
 */
export function Countdown({
  target,
  label,
  dateText,
  colours,
  seed,
  wax,
}: {
  target: string;
  label: string;
  dateText?: string;
  colours: string[];
  seed: number;
  wax: string;
}) {
  const state = useCountdown(target);

  if (state.phase === "live" || state.phase === "past") {
    return (
      <div className="cr-count-done">
        <p className="cr-hand cr-count-done-line">{state.phase === "live" ? COPY.countdownLive : COPY.countdownPast}</p>
        {dateText ? <p className="cr-soft">{dateText}</p> : null}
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
    <div className="cr-count-wrap">
      <p className="cr-count-until">
        {COPY.countdownUntil} <span className="cr-hand cr-count-label">{label}</span>
      </p>
      <div role="timer" aria-label={spoken} className="cr-count" data-ready={ahead ? "true" : "false"}>
        {units.map((unit, i) => (
          <div key={unit.key} className="cr-count-unit">
            <span className="cr-count-box">
              <Scribble color={colours[i % colours.length]} seed={seed + i * 31} wax={wax} className="cr-count-fill" />
              <span className="cr-hand cr-count-num">{String(unit.value).padStart(2, "0")}</span>
            </span>
            <span className="cr-count-word">{unit.value === 1 ? unit.words[0] : unit.words[1]}</span>
          </div>
        ))}
      </div>
      {dateText ? <p className="cr-soft">{dateText}</p> : null}
    </div>
  );
}
