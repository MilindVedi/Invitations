"use client";

import { useSyncExternalStore } from "react";

/**
 * The current second, ticking once a second — null on the server and during
 * hydration, so countdown markup never disagrees between server and browser.
 * Render a neutral state (or keep the numbers invisible) while it is null.
 */
const subscribe = (tick: () => void) => {
  const id = window.setInterval(tick, 1000);
  return () => window.clearInterval(id);
};

export function useSecond(): number | null {
  return useSyncExternalStore(
    subscribe,
    () => Math.floor(Date.now() / 1000),
    () => null,
  );
}

export type CountdownState =
  | { phase: "waiting" }
  | { phase: "ahead"; days: number; hours: number; minutes: number; seconds: number; totalSeconds: number }
  /** Started less than `liveHours` ago — "the celebration has begun". */
  | { phase: "live" }
  | { phase: "past" };

export function countdownTo(targetIso: string, nowSeconds: number | null, liveHours = 6): CountdownState {
  if (nowSeconds === null) return { phase: "waiting" };
  const left = Math.floor(Date.parse(targetIso) / 1000) - nowSeconds;
  if (left <= 0) return left > -liveHours * 3600 ? { phase: "live" } : { phase: "past" };
  return {
    phase: "ahead",
    days: Math.floor(left / 86400),
    hours: Math.floor((left % 86400) / 3600),
    minutes: Math.floor((left % 3600) / 60),
    seconds: left % 60,
    totalSeconds: left,
  };
}

/** Countdown ticking every second: `useCountdown(model.countdown.target)`. */
export function useCountdown(targetIso: string, liveHours = 6): CountdownState {
  return countdownTo(targetIso, useSecond(), liveHours);
}
