"use client";

import { countdownTo, useSecond } from "../kit/clock";
import { COPY } from "./config";

/** Calendar day number in India time — nights between two moments, the way children count "sleeps". */
const IST_OFFSET = 5.5 * 3_600_000;
const istDay = (ms: number) => Math.floor((ms + IST_OFFSET) / 86_400_000);

export function Sleeps({ target, label, dateText, timeText }: { target: string; label: string; dateText?: string; timeText: string }) {
  const now = useSecond();
  const state = countdownTo(target, now);
  const sleeps = now === null ? 0 : istDay(Date.parse(target)) - istDay(now * 1000);

  let figure = "0";
  let line = `${COPY.sleepsMany} ${label}`;
  let big = true;
  if (state.phase === "ahead" && sleeps >= 1) {
    figure = String(sleeps);
    line = `${sleeps === 1 ? COPY.sleepsOne : COPY.sleepsMany} ${label}`;
  } else if (state.phase === "ahead") {
    figure = COPY.today;
    line = `${label} ${COPY.todayLine} ${timeText}`;
  } else if (state.phase === "live") {
    figure = COPY.countdownLive;
    line = label;
    big = false;
  } else if (state.phase === "past") {
    figure = COPY.countdownPast;
    line = "";
    big = false;
  }

  return (
    <div className="flex flex-col items-center text-center">
      {/* Waiting (server + hydration): the same shape, invisible, so nothing jumps when the numbers arrive. */}
      <div className="lb-sleeps flex flex-col items-center" data-waiting={state.phase === "waiting" || undefined} aria-live="polite">
        <p className={big ? "lb-display lb-figure" : "lb-display max-w-[14ch] text-[clamp(2.2rem,9vw,3rem)] leading-tight text-(--lb-moon)"}>{figure}</p>
        {line ? <p className="mt-3 max-w-[30ch] text-balance text-[1.25rem] font-semibold leading-snug text-(--lb-cream)">{line}</p> : null}
      </div>
      {dateText ? <p className="mt-4 text-[1.0625rem] text-(--lb-cream-soft)">{dateText}</p> : null}
    </div>
  );
}
