"use client";

import { MotionConfig } from "motion/react";
import { memo, useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { COPY, TIMING } from "./config";

/**
 * The radio and its gate. The hero *is* the gate: the guest presses the
 * power knob, the dial lamp warms up (CSS, an opacity layer), the needle
 * sweeps across the printed stations and settles on the owner's (WAAPI,
 * transform only), the magic eye closes, and the announcement comes through
 * line by line. The page below is in the DOM throughout, inert and
 * scroll-locked until the needle has settled.
 */

type Stage = "off" | "tuning" | "on";

const noopSubscribe = () => () => {};
function useHeardBefore(key: string | null): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => {
      if (!key) return false;
      try {
        return sessionStorage.getItem(key) === "1";
      } catch {
        return false;
      }
    },
    () => false,
  );
}

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/** Where the needle starts, as a fraction of the dial. */
const START = 0.02;
/** The tuning knob turns this far for a full sweep of the dial. */
const KNOB_TURN = 300;

/** The needle's path: right past the stations, back past the rest, a small overshoot, a wobble, still. */
function sweep(rest: number): { at: number; offset: number; easing: string }[] {
  return [
    { at: START, offset: 0, easing: "cubic-bezier(0.45, 0, 0.3, 1)" },
    { at: 0.93, offset: 0.4, easing: "cubic-bezier(0.45, 0, 0.3, 1)" },
    { at: rest - 0.1, offset: 0.68, easing: "cubic-bezier(0.3, 0, 0.3, 1)" },
    { at: rest + 0.03, offset: 0.82, easing: "cubic-bezier(0.4, 0, 0.4, 1)" },
    { at: rest - 0.012, offset: 0.92, easing: "cubic-bezier(0.4, 0, 0.4, 1)" },
    { at: rest, offset: 1, easing: "linear" },
  ];
}

const needleAt = (at: number) => `translateX(${(at * 100).toFixed(2)}%)`;
const knobAt = (at: number) => `rotate(${(at * KNOB_TURN - 150).toFixed(1)}deg)`;

export interface RadioProps {
  /** The announcement's lines, in reading order; they come through one by one once the needle settles. */
  lines: ReactNode[];
  station: string;
  rest: number;
  dialTop: { name: string; at: number }[];
  dialBottom: { name: string; at: number }[];
  scale: readonly string[];
  /** One or two initials for the nameplate. */
  initials: string[];
  skipIntro?: boolean;
  /** sessionStorage key; null = always start switched off (previews). */
  rememberKey: string | null;
  children: ReactNode;
}

export function Radio({ lines, station, rest, dialTop, dialBottom, scale, initials, skipIntro = false, rememberKey, children }: RadioProps) {
  const heardBefore = useHeardBefore(rememberKey);
  const [stage, setStage] = useState<Stage>("off");
  const [tuned, setTuned] = useState(false);
  const current: Stage = (heardBefore || skipIntro) && stage === "off" ? "on" : stage;
  const isTuned = current === "on" || tuned;

  const run = useRef(0);
  const needle = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLSpanElement>(null);
  const animations = useRef<Animation[]>([]);
  const button = useRef<HTMLButtonElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const hadFocus = useRef(false);

  // Nothing scrolls behind a radio that is still off.
  useEffect(() => {
    if (current === "on") return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [current]);

  // A keyboard user who switched it on continues from the announcement.
  useEffect(() => {
    if (current === "on" && hadFocus.current) {
      hadFocus.current = false;
      text.current?.focus({ preventScroll: true });
    }
  }, [current]);

  const finish = useCallback(() => {
    run.current++;
    animations.current.forEach((a) => a.cancel());
    animations.current = [];
    setTuned(true);
    setStage("on");
  }, []);

  const switchOn = useCallback(async () => {
    if (stage === "tuning") {
      hadFocus.current = document.activeElement === button.current;
      finish();
      return;
    }
    if (stage !== "off") return;
    if (rememberKey) {
      try {
        sessionStorage.setItem(rememberKey, "1");
      } catch {
        // Private mode: the radio is simply off again next time.
      }
    }
    const token = ++run.current;
    setStage("tuning");

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTuned(true);
      await wait(TIMING.reducedMs);
      if (token === run.current) {
        hadFocus.current = document.activeElement === button.current;
        setStage("on");
      }
      return;
    }

    const path = sweep(rest);
    const timing = { duration: TIMING.sweepMs, delay: TIMING.sweepDelayMs, fill: "both" as const };
    if (needle.current) {
      animations.current.push(needle.current.animate(path.map((k) => ({ transform: needleAt(k.at), offset: k.offset, easing: k.easing })), timing));
    }
    if (knob.current) {
      animations.current.push(knob.current.animate(path.map((k) => ({ transform: knobAt(k.at), offset: k.offset, easing: k.easing })), timing));
    }
    try {
      await Promise.all(animations.current.map((a) => a.finished));
    } catch {
      return; // cancelled by a second tap
    }
    if (token !== run.current) return;
    setTuned(true);
    await wait(TIMING.settleMs);
    if (token === run.current) {
      hadFocus.current = document.activeElement === button.current;
      setStage("on");
    }
  }, [finish, rememberKey, rest, stage]);

  const resting = current === "off" ? START : rest;

  return (
    <MotionConfig reducedMotion="user">
      <div className="rd-stage" data-stage={current} data-tuned={isTuned ? "" : undefined}>
        <noscript>
          <style>{`.rd-line{opacity:1!important;transform:none!important}.rd-lamp,.rd-halo,.rd-eye-shut{opacity:1!important}.rd-dim,.rd-eye-open{opacity:0!important}.rd-power,.rd-hint{display:none!important}`}</style>
        </noscript>

        <header className="rd-hero">
          <div className="rd-set">
            <div className="rd-halo" aria-hidden="true" />
            <div className="rd-cabinet">
              <Grille initials={initials} />

              <div className="rd-dial">
                <DialGlass station={station} rest={rest} top={dialTop} bottom={dialBottom} scale={scale} />
                <div className="rd-dim" aria-hidden="true" />
                <div className="rd-lamp" aria-hidden="true" />
                <div className="rd-needle-track" aria-hidden="true">
                  <div ref={needle} className="rd-needle-run" style={{ transform: needleAt(resting) }}>
                    <span className="rd-needle" />
                  </div>
                </div>
              </div>

              <div className="rd-controls">
                <span className="rd-knob-wrap">
                  {current !== "on" ? (
                    <button
                      ref={button}
                      type="button"
                      data-wm-open
                      className="rd-power"
                      aria-label={current === "tuning" ? COPY.skipLabel : COPY.openLabel}
                      onClick={switchOn}
                    />
                  ) : null}
                  <span className="rd-knob rd-knob-power" aria-hidden="true">
                    <span className="rd-knob-cap" />
                  </span>
                </span>

                <span className="rd-eye" aria-hidden="true">
                  <span className="rd-eye-glow" />
                  <span className="rd-eye-open" />
                  <span className="rd-eye-shut" />
                </span>

                <span className="rd-knob-wrap" aria-hidden="true">
                  <span ref={knob} className="rd-knob" style={{ transform: knobAt(resting) }}>
                    <span className="rd-knob-cap" />
                  </span>
                </span>
              </div>
            </div>
            <div className="rd-feet" aria-hidden="true" />
            {current !== "on" ? (
              <p className="rd-hint" aria-hidden="true">
                {COPY.hint}
              </p>
            ) : null}
          </div>

          <div ref={text} tabIndex={-1} className="rd-announce" aria-live="polite">
            {lines.map((line, i) => (
              <div key={i} className="rd-line" style={{ "--i": i } as CSSProperties}>
                {line}
              </div>
            ))}
          </div>
        </header>

        <div className="rd-page" inert={current !== "on"}>
          {children}
        </div>
      </div>
    </MotionConfig>
  );
}

/* ------------------------------------------------------------------ drawing */

/** Speaker cloth with a fretwork of five arches over it and the brass nameplate. Static: memoised. */
const Grille = memo(function Grille({ initials }: { initials: string[] }) {
  return (
    <div className="rd-grille" aria-hidden="true">
      <svg className="rd-fret" viewBox="0 0 400 150" preserveAspectRatio="none" focusable="false">
        {[0, 1, 2, 3, 4].map((i) => {
          const x = 46 + i * 77;
          const h = 112 - Math.abs(i - 2) * 22;
          return <path key={i} d={`M${x - 26} 150 V${150 - h + 26} A26 26 0 0 1 ${x + 26} ${150 - h + 26} V150`} fill="none" stroke="var(--rd-fret)" strokeWidth="9" />;
        })}
      </svg>
      {initials.length ? <span className="rd-plate">{initials.join(" · ")}</span> : null}
    </div>
  );
});

const X0 = 30;
const SPAN = 540;
const xOf = (at: number) => +(X0 + SPAN * at).toFixed(1);

/** The printed dial: two rows of stations, a scale of ticks and wavelengths, and the owner's station. */
const DialGlass = memo(function DialGlass({
  station,
  rest,
  top,
  bottom,
  scale,
}: {
  station: string;
  rest: number;
  top: { name: string; at: number }[];
  bottom: { name: string; at: number }[];
  scale: readonly string[];
}) {
  const ticks = Array.from({ length: 49 }, (_, i) => i / 48);
  const long = Array.from(station).length > 10;
  return (
    <svg className="rd-glass" viewBox="0 0 600 132" focusable="false" aria-hidden="true">
      <g className="rd-print" fill="var(--rd-dial-ink)">
        {top.map((s) => (
          <text key={s.name} x={xOf(s.at)} y="30" textAnchor="middle" fontSize="15">
            {s.name}
          </text>
        ))}
        {bottom.map((s) => (
          <text key={s.name} x={xOf(s.at)} y="118" textAnchor="middle" fontSize="12" opacity="0.72">
            {s.name}
          </text>
        ))}
        {scale.map((label, i) => (
          <text key={label} x={xOf(i / (scale.length - 1))} y="88" textAnchor="middle" fontSize="10" opacity="0.6">
            {label}
          </text>
        ))}
      </g>
      <g stroke="var(--rd-dial-ink)" strokeWidth="1.2">
        <line x1={X0} x2={X0 + SPAN} y1="62" y2="62" opacity="0.55" />
        {ticks.map((t, i) => (
          <line key={i} x1={xOf(t)} x2={xOf(t)} y1={i % 8 === 0 ? 50 : 55} y2="62" opacity={i % 8 === 0 ? 0.7 : 0.45} />
        ))}
      </g>
      <g className="rd-station">
        <path d={`M${xOf(rest)} 40 l5 5 l-5 5 l-5 -5 z`} fill="var(--rd-needle)" />
        <text
          x={xOf(rest)}
          y="30"
          textAnchor="middle"
          fontSize="15"
          fill="var(--rd-needle)"
          {...(long ? { textLength: 118, lengthAdjust: "spacingAndGlyphs" } : {})}
        >
          {station}
        </text>
      </g>
    </svg>
  );
});
