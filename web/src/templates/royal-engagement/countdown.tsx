"use client";

import { AnimatePresence, motion } from "motion/react";
import { useSyncExternalStore } from "react";
import { EASE_OUT } from "./config";

/** One tick a second; null on the server and during hydration, so the markup never disagrees. */
const subscribe = (tick: () => void) => {
  const id = window.setInterval(tick, 1000);
  return () => window.clearInterval(id);
};
const useSecond = () =>
  useSyncExternalStore(
    subscribe,
    () => Math.floor(Date.now() / 1000),
    () => null,
  );

/** One digit that rolls down to its next value — the only motion in the countdown, and only on change. */
function Digit({ value }: { value: string }) {
  return (
    <span className="relative inline-block h-[1.05em] w-[0.62em] overflow-hidden text-center align-bottom">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={value}
          className="absolute inset-0"
          initial={{ y: "-70%", opacity: 0, filter: "blur(2px)" }}
          animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
          exit={{ y: "70%", opacity: 0, filter: "blur(2px)" }}
          transition={{ duration: 0.45, ease: EASE_OUT }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function Unit({ value, label, pad }: { value: number; label: string; pad: number }) {
  const digits = String(value).padStart(pad, "0").split("");
  return (
    <div className="flex flex-col items-center gap-2">
      <span className="rv-display flex text-[clamp(2.5rem,12vw,4.1rem)] leading-none text-rv-zari-light">
        {digits.map((d, i) => (
          <Digit key={digits.length - i} value={d} />
        ))}
      </span>
      <span className="text-[0.95rem] italic text-rv-zari/90">{label}</span>
    </div>
  );
}

function Separator() {
  return <span className="mt-[0.9rem] h-1.5 w-1.5 shrink-0 rotate-45 bg-rv-zari/80 sm:mt-6" aria-hidden="true" />;
}

export function Countdown({
  target,
  label,
  untilWord,
  liveText,
  pastText,
  dateText,
}: {
  target: string;
  label: string;
  untilWord: string;
  liveText: string;
  pastText: string;
  dateText?: string;
}) {
  const now = useSecond();
  const targetSeconds = Math.floor(Date.parse(target) / 1000);
  const left = now === null ? null : targetSeconds - now;

  if (left !== null && left <= 0) {
    // Within six hours of the start, the party is on; after that it is over.
    return (
      <div className="flex flex-col items-center gap-3 text-center">
        <p className="rv-display text-[clamp(1.9rem,8vw,2.6rem)] text-rv-zari-light">{left > -6 * 3600 ? liveText : pastText}</p>
        {dateText ? <p className="italic text-rv-zari">{dateText}</p> : null}
      </div>
    );
  }

  const total = Math.max(left ?? 0, 0);
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const spoken = `${days} days, ${hours} hours and ${minutes} minutes ${untilWord} ${label}`;

  return (
    <div className="flex flex-col items-center gap-7 text-center">
      <p className="text-[1.1rem] italic text-rv-zari-light/90">
        {untilWord} {label}
      </p>
      <div
        role="timer"
        aria-label={left === null ? undefined : spoken}
        className="flex items-start justify-center gap-3 transition-opacity duration-700 sm:gap-5"
        style={{ opacity: left === null ? 0 : 1 }}
      >
        <Unit value={days} label={days === 1 ? "day" : "days"} pad={2} />
        <Separator />
        <Unit value={hours} label={hours === 1 ? "hour" : "hours"} pad={2} />
        <Separator />
        <Unit value={minutes} label={minutes === 1 ? "minute" : "minutes"} pad={2} />
        <Separator />
        <Unit value={seconds} label="seconds" pad={2} />
      </div>
      {dateText ? <p className="text-[0.98rem] text-rv-zari">{dateText}</p> : null}
    </div>
  );
}
