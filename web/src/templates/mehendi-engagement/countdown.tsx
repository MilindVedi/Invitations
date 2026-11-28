"use client";

import { useCountdown } from "../kit/clock";
import { COPY } from "./config";
import { Tikki } from "./ornaments";

/**
 * The countdown as one large tikki: the days in Amita at its centre, the rest
 * as a plain ticking line beneath. No rolling digits — numbers simply change.
 * Before hydration ("waiting") the tikki shows the date instead of numbers, so
 * server and browser markup agree.
 */
export function Countdown({ target, untilLabel, dateText }: { target: string; untilLabel: string; dateText?: string }) {
  const state = useCountdown(target);
  const pad = (n: number) => String(n).padStart(2, "0");

  if (state.phase === "live" || state.phase === "past") {
    return (
      <div className="flex flex-col items-center gap-5 text-center">
        <Tikki rich className="mh-tikki-xl">
          <span className="mh-display mh-count-word">{state.phase === "live" ? COPY.countdownLive : COPY.countdownPast}</span>
        </Tikki>
        {state.phase === "live" ? <p className="text-(--mh-ink-soft)">{COPY.countdownLiveLine}</p> : null}
      </div>
    );
  }

  const ahead = state.phase === "ahead" ? state : null;
  const spoken = ahead ? `${ahead.days} days, ${ahead.hours} hours and ${ahead.minutes} minutes ${COPY.countdownUntil} ${untilLabel}` : undefined;

  return (
    <div className="flex flex-col items-center gap-6 text-center" role="timer" aria-label={spoken}>
      <Tikki rich className="mh-tikki-xl">
        <span className={`mh-count-days mh-display ${ahead ? "" : "opacity-0"}`} aria-hidden="true">
          {ahead ? ahead.days : "00"}
        </span>
        <span className="mh-count-label" aria-hidden="true">
          {ahead && ahead.days === 1 ? COPY.countdownDays.one : COPY.countdownDays.many}
        </span>
      </Tikki>
      <p className="mh-count-line" aria-hidden="true">
        <span className={ahead ? "" : "opacity-0"}>
          <span className="mh-num">{pad(ahead?.hours ?? 0)}</span> h <span className="mh-num">{pad(ahead?.minutes ?? 0)}</span> m{" "}
          <span className="mh-num">{pad(ahead?.seconds ?? 0)}</span> s
        </span>
        <span className="block text-(--mh-ink-soft)">
          {COPY.countdownUntil} {untilLabel}
        </span>
      </p>
      {dateText ? <p className="text-[0.95rem] text-(--mh-ink-soft)">{dateText}</p> : null}
    </div>
  );
}
