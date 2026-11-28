"use client";

import { useEffect, useState, useSyncExternalStore, type CSSProperties } from "react";
import { AUTO_POWER_MS, COPY, STRIKE_MS } from "./config";
import { Sparkle, Standoffs } from "./ornaments";

/**
 * The wall and the sign — the template's one bold thing. The sign is drawn
 * unlit on the server; after a beat (or when the guest flips the switch) it
 * strikes: CSS keyframes on opacity, one clock for every tube and for the light
 * on the wall, chosen through data-nn-power:
 *
 *   dark — waiting, unlit glass     on — striking (3s), then steady
 *   lit  — already seen this session, steady with no strike
 *   off  — the guest switched it off (tubes die with a short afterglow)
 */

type Power = "dark" | "on" | "lit" | "off";

const noopSubscribe = () => () => {};

function useSeen(key: string | null): boolean {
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

function remember(key: string | null) {
  if (!key) return;
  try {
    sessionStorage.setItem(key, "1");
  } catch {
    // Private mode: the sign simply strikes again next time.
  }
}

export interface NeonHeroProps {
  title: string;
  signLines: string[];
  nameSize: number;
  milestone?: string;
  milestoneSize: number;
  invocation?: string;
  invocationLang?: string;
  subtitle?: string;
  dayLine?: string;
  timeLine?: string;
  /** Editor preview: start steady-lit, no strike. */
  skipIntro?: boolean;
  /** sessionStorage key — once powered, a reload in the same session starts lit. Null = always strike. */
  rememberKey: string | null;
}

function Tube({ lines, className, style }: { lines: string[]; className: string; style?: CSSProperties }) {
  const text = lines.map((line, i) => (
    <span key={i} className="block">
      {line}
    </span>
  ));
  return (
    <span className={`nn-tube ${className}`} style={style}>
      <span className="nn-glass">{text}</span>
      <span className="nn-light">{text}</span>
    </span>
  );
}

export function NeonHero(props: NeonHeroProps) {
  const { rememberKey, skipIntro = false } = props;
  const seen = useSeen(rememberKey);
  const [power, setPower] = useState<Power | null>(null);
  const current: Power = power ?? (seen || skipIntro ? "lit" : "dark");

  const turn = (next: "on" | "off") => {
    remember(rememberKey);
    setPower(next);
  };

  useEffect(() => {
    if (power !== null || seen || skipIntro) return;
    const timer = window.setTimeout(() => {
      remember(rememberKey);
      setPower("on");
    }, AUTO_POWER_MS);
    return () => window.clearTimeout(timer);
  }, [power, seen, skipIntro, rememberKey]);

  const on = current === "on" || current === "lit";

  return (
    <header className="nn-hero" data-nn-power={current} style={{ "--nn-strike-dur": `${STRIKE_MS}ms` } as CSSProperties}>
      <noscript>
        <style>{`.nn-hero .nn-light,.nn-hero .nn-wash{opacity:1!important;animation:none!important}.nn-hint{display:none!important}`}</style>
      </noscript>
      <div className="nn-wash nn-wall-lit" aria-hidden="true" />
      <div className="nn-wash nn-glow" aria-hidden="true" />

      <div className="nn-hero-inner">
        {props.invocation ? (
          <p lang={props.invocationLang} className="mb-10 text-center text-[1.05rem] text-(--nn-text-soft)">
            {props.invocation}
          </p>
        ) : null}

        <div className="nn-board-wrap">
          <h1 className="nn-board">
            <span className="sr-only">{props.title}</span>
            <span className="nn-sign" aria-hidden="true">
              <Standoffs />
              <Tube lines={props.signLines} className="nn-tube-a nn-name" style={{ fontSize: `${props.nameSize}cqi` }} />
              {props.milestone ? (
                <span className="nn-tube nn-tube-b nn-number" style={{ fontSize: `${props.milestoneSize}cqi` }}>
                  <span className="nn-glass nn-outline">{props.milestone}</span>
                  <span className="nn-light nn-outline">{props.milestone}</span>
                </span>
              ) : (
                <Swash />
              )}
              {Math.max(...props.signLines.map((l) => l.length)) <= 9 ? <Sparkle className="nn-spark-1" tube="b" /> : null}
              <Sparkle className="nn-spark-2" tube="a" />
            </span>
          </h1>

          <svg className="nn-cable" viewBox="0 0 30 60" preserveAspectRatio="none" aria-hidden="true">
            <path d="M22 0 C22 22 6 24 8 60" fill="none" stroke="#120509" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M21.4 2 C21.4 22 5.6 24 7.4 58" fill="none" stroke="#fff" strokeOpacity="0.16" strokeWidth="0.8" strokeLinecap="round" />
          </svg>

          <div className="nn-switch-wrap">
            <button
              type="button"
              className="nn-switch"
              data-wm-open
              aria-pressed={on}
              aria-label={COPY.switchLabel}
              onClick={() => turn(on ? "off" : "on")}
            >
              <span className="nn-rocker" data-on={on}>
                <span className="nn-pilot" />
              </span>
            </button>
            <span className="nn-switch-tape" aria-hidden="true">
              {COPY.switchTape}
            </span>
            <span className="nn-hint" aria-hidden="true">
              {COPY.switchHint}
            </span>
          </div>
        </div>

        {props.subtitle || props.dayLine ? (
          <div className="nn-hero-info">
            {props.subtitle ? <p className="text-[1.2rem] leading-[1.45] text-(--nn-text) sm:text-[1.4rem]">{props.subtitle}</p> : null}
            {props.dayLine ? (
              <p className={`${props.subtitle ? "mt-5" : ""} text-[1.02rem] leading-[1.5] text-(--nn-text-soft) sm:text-[1.1rem]`}>
                <span className="block font-semibold text-(--nn-text)">{props.dayLine}</span>
                {props.timeLine ? <span className="block">{props.timeLine}</span> : null}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </header>
  );
}

/** Without a milestone the name gets a neon underline swash instead of a number. */
function Swash() {
  const d = "M8 22 C40 6 70 30 104 16 C132 5 160 22 192 12";
  return (
    <span className="nn-tube nn-tube-b nn-swash">
      <svg viewBox="0 0 200 32" className="nn-glass">
        <path d={d} fill="none" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <svg viewBox="0 0 200 32" className="nn-light">
        <path d={d} fill="none" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    </span>
  );
}
