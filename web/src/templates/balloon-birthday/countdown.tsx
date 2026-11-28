"use client";

import { AnimatePresence, motion } from "motion/react";
import type { CSSProperties } from "react";
import { useCountdown } from "../kit/clock";
import { COPY, EASE_OUT } from "./config";
import { BalloonShape, type Paper } from "./paper";

const UNITS = [
  { key: "days", paper: "c1", text: "var(--bp-on-c1)" },
  { key: "hours", paper: "c2", text: "var(--bp-ink)" },
  { key: "minutes", paper: "c3", text: "var(--bp-ink)" },
  { key: "seconds", paper: "paper", text: "var(--bp-ink)" },
] as const;

/** The value rolls up when it changes — the only motion here, and only on change. */
function Value({ value }: { value: string }) {
  return (
    <span className="bp-count-value">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={value}
          className="block"
          initial={{ y: "45%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: "-45%", opacity: 0 }}
          transition={{ duration: 0.35, ease: EASE_OUT }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function Countdown({ target, dateText }: { target: string; dateText?: string }) {
  const state = useCountdown(target);

  if (state.phase === "live" || state.phase === "past") {
    return (
      <div className="flex flex-col items-center gap-3 text-center">
        <p className="bp-display bp-letters text-[clamp(2.1rem,10vw,3rem)] leading-none">{state.phase === "live" ? COPY.countdownLive : COPY.countdownPast}</p>
        {dateText ? <p className="text-[1.05rem] font-medium text-(--bp-ink-soft)">{dateText}</p> : null}
      </div>
    );
  }

  const values = state.phase === "ahead" ? { days: state.days, hours: state.hours, minutes: state.minutes, seconds: state.seconds } : null;
  const spoken = values ? `${values.days} days, ${values.hours} hours and ${values.minutes} minutes` : undefined;

  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <h2 className="bp-display bp-letters text-[clamp(1.9rem,8.4vw,2.6rem)] leading-none">{COPY.countdownHeading}</h2>
      <div role="timer" aria-label={spoken} className="bp-count" style={{ opacity: values ? 1 : 0 }}>
        {UNITS.map((unit, i) => {
          const n = values?.[unit.key] ?? 0;
          const [one, many] = COPY.countdownUnits[unit.key];
          const digits = String(n).padStart(2, "0");
          return (
            <div key={unit.key} className="bp-count-unit" style={{ "--tilt": `${[-4, 3, -2, 4][i]}deg`, "--bob-delay": `${-i * 0.9}s` } as CSSProperties}>
              <div className="bp-count-balloon">
                <BalloonShape paper={unit.paper as Paper} className="h-full w-full" />
                <span className={`bp-display bp-count-digits ${digits.length > 2 ? "bp-count-digits-3" : ""}`} style={{ color: unit.text }} aria-hidden="true">
                  <Value value={digits} />
                </span>
              </div>
              <svg viewBox="0 0 20 40" className="bp-count-string" aria-hidden="true" focusable="false">
                <path d="M10 0C4 10 16 18 10 28C7 33 10 37 10 40" />
              </svg>
              <span className="bp-count-label">{n === 1 ? one : many}</span>
            </div>
          );
        })}
      </div>
      {dateText ? <p className="text-[1.05rem] font-medium text-(--bp-ink-soft)">{dateText}</p> : null}
    </div>
  );
}
