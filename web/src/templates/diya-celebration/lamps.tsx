"use client";

import { MotionConfig } from "motion/react";
import { memo, useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { hashString, seeded } from "../kit/random";
import { Bandhanwar, DiyaBody, Flame, LAMPS, r2, Rangoli, ringPoint, WICK, wickOf, type Strands } from "./art";
import { COPY, FLOOR, TIMING } from "./config";

/**
 * The courtyard and its gate. The hero *is* the gate: the guest lights the
 * nearest diya and the flame passes round the ring; each lamp lifts some of
 * the shade (CSS keyed off --dy-lit) and the hero's lines come into the light
 * at evenly spaced lamps. The page below is in the DOM throughout, inert and
 * scroll-locked until the last lamp has caught.
 */

type Stage = "dark" | "lighting" | "open";
const N = LAMPS.length;

const noopSubscribe = () => () => {};
function useLitBefore(key: string | null): boolean {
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
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** The spark's path from lamp k-1's flame to lamp k's wick: along the ring, with a small hop. */
function hopFrames(k: number) {
  const from = LAMPS[k - 1];
  const to = LAMPS[k];
  const steps = 12;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const u = easeInOut(i / steps);
    const p = ringPoint(from.angle + (to.angle - from.angle) * u);
    const s = from.s + (to.s - from.s) * u;
    const lift = Math.sin(Math.PI * u) * 13 * s + (1 - u) * 14 * from.s;
    const x = p.x + WICK.x * s;
    const y = p.y + WICK.y * s - lift;
    return { transform: `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`, opacity: i === 0 ? 0.4 : i === steps ? 0.9 : 1 };
  });
}

const TORANS: { width: number; strands: Strands; className: string }[] = [
  { width: 400, strands: [[0.05, 4], [0.78, 5], [0.88, 7], [0.97, 10]], className: "dy-toran dy-toran-s" },
  { width: 820, strands: [[0.03, 5], [0.74, 8], [0.86, 11], [0.95, 7]], className: "dy-toran dy-toran-m" },
  { width: 1440, strands: [[0.02, 6], [0.5, 4], [0.62, 7], [0.74, 10], [0.86, 13], [0.94, 8], [0.985, 11]], className: "dy-toran dy-toran-l" },
];

/** Static drawing — memoised so each lamp catching re-renders only what changes. */
const Torans = memo(function Torans() {
  return TORANS.map((t) => <Bandhanwar key={t.width} width={t.width} strands={t.strands} className={t.className} />);
});
const Floor = memo(function Floor() {
  return (
    <g className="dy-rangoli" transform={`translate(${FLOOR.cx} ${FLOOR.cy}) scale(1 ${FLOOR.squash})`}>
      <Rangoli />
    </g>
  );
});

export interface CourtyardProps {
  /** The hero's lines, in reading order; each comes into the light with a lamp. */
  lines: ReactNode[];
  seed: string;
  skipIntro?: boolean;
  /** sessionStorage key; null = always start dark (previews). */
  rememberKey: string | null;
  children: ReactNode;
}

export function Courtyard({ lines, seed, skipIntro = false, rememberKey, children }: CourtyardProps) {
  const litBefore = useLitBefore(rememberKey);
  const [stage, setStage] = useState<Stage>("dark");
  const [lit, setLit] = useState(0);
  const current: Stage = (litBefore || skipIntro) && stage === "dark" ? "open" : stage;
  const litCount = current === "open" ? N : lit;

  const run = useRef(0);
  const spark = useRef<SVGGElement>(null);
  const flight = useRef<Animation | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const hadFocus = useRef(false);

  // Nothing scrolls behind an unlit courtyard.
  useEffect(() => {
    if (current === "open") return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    // On a very short screen the hero can run past the fold; the first lamp must stay reachable.
    const rect = button.current?.getBoundingClientRect();
    if (rect && rect.bottom > window.innerHeight) window.scrollTo(0, window.scrollY + rect.bottom - window.innerHeight + 12);
    return () => {
      root.style.overflow = previous;
    };
  }, [current]);

  // A keyboard user who lit the lamps continues from the hero text, not from nowhere.
  useEffect(() => {
    if (current === "open" && hadFocus.current) {
      hadFocus.current = false;
      text.current?.focus({ preventScroll: true });
    }
  }, [current]);

  const finish = useCallback(() => {
    run.current++;
    flight.current?.cancel();
    setLit(N);
    setStage("open");
  }, []);

  const light = useCallback(async () => {
    if (stage === "lighting") {
      // A second tap lights every lamp at once.
      hadFocus.current = document.activeElement === button.current;
      finish();
      return;
    }
    if (stage !== "dark") return;
    if (rememberKey) {
      try {
        sessionStorage.setItem(rememberKey, "1");
      } catch {
        // Private mode: the courtyard is simply dark again next time.
      }
    }
    const token = ++run.current;
    setStage("lighting");
    setLit(1);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setLit(N);
      await wait(TIMING.reducedMs);
      if (token === run.current) {
        hadFocus.current = document.activeElement === button.current;
        setStage("open");
      }
      return;
    }

    await wait(TIMING.firstHoldMs);
    for (let k = 1; k < N; k++) {
      if (token !== run.current || !spark.current) return;
      const animation = spark.current.animate(hopFrames(k), { duration: TIMING.hopMs, easing: "linear", fill: "forwards" });
      flight.current = animation;
      try {
        await animation.finished;
      } catch {
        return; // cancelled by a second tap
      }
      if (token !== run.current) return;
      setLit(k + 1);
      await wait(TIMING.catchMs);
    }
    spark.current?.animate([{ opacity: 0.9 }, { opacity: 0 }], { duration: 200, fill: "forwards" });
    await wait(TIMING.settleMs);
    if (token === run.current) {
      hadFocus.current = document.activeElement === button.current;
      setStage("open");
    }
  }, [finish, rememberKey, stage]);

  // Each line lights with a lamp: the first with the tapped lamp, the last with the last.
  const lineAt = lines.map((_, i) => (lines.length <= 1 ? 0 : Math.round((i * (N - 1)) / (lines.length - 1))));
  const random = seeded(hashString(seed));
  const flicker = LAMPS.map(() => ({ "--dy-fl-d": `${(2.2 + random() * 1.4).toFixed(2)}s`, "--dy-fl-o": `${(-random() * 3).toFixed(2)}s` }) as CSSProperties);
  const first = LAMPS[0];
  const firstWick = wickOf(first);

  return (
    <MotionConfig reducedMotion="user">
      <div className="dy-court" data-dy-stage={current} style={{ "--dy-lit": litCount, "--dy-n": N } as CSSProperties}>
        <noscript>
          <style>{`.dy-line{opacity:1!important;filter:none!important}.dy-shade{opacity:0!important}.dy-warm,.dy-glow,.dy-flame{opacity:1!important}.dy-gatebtn,.dy-hint,.dy-ember{display:none!important}.dy-rangoli{opacity:1!important}`}</style>
        </noscript>

        <header className="dy-hero">
          <div className="dy-warm" aria-hidden="true" />
          <Torans />
          <div className="dy-shade" aria-hidden="true" />

          <div ref={text} tabIndex={-1} className="dy-hero-text">
            {lines.map((line, i) => (
              <div key={i} className="dy-line" data-lit={litCount > lineAt[i] ? "" : undefined}>
                {line}
              </div>
            ))}
          </div>

          <div className="dy-floor">
            {/* What stands in the dark: the rangoli and the clay. */}
            <svg className="dy-floor-base" viewBox={`0 0 ${FLOOR.width} ${FLOOR.height}`} aria-hidden="true" focusable="false">
              <defs>
                <linearGradient id="dy-clay-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="var(--dy-clay-lit)" />
                  <stop offset="0.45" stopColor="var(--dy-clay)" />
                  <stop offset="1" stopColor="var(--dy-clay-deep)" />
                </linearGradient>
              </defs>
              <Floor />
              {LAMPS.map((lamp, i) => (
                <g key={i} className="dy-diya" data-lit={litCount > i ? "" : undefined} transform={`translate(${lamp.x.toFixed(1)} ${lamp.y.toFixed(1)}) scale(${lamp.s.toFixed(3)})`}>
                  <ellipse cx="3" cy="13" rx="25" ry="4.5" fill="var(--dy-night-deep)" opacity="0.45" />
                  <DiyaBody gradient="dy-clay-grad" />
                </g>
              ))}
            </svg>

            {/* What gives light: glows, flames, the ember and the travelling spark. */}
            <svg className="dy-floor-light" viewBox={`0 0 ${FLOOR.width} ${FLOOR.height}`} aria-hidden="true" focusable="false">
              <defs>
                <radialGradient id="dy-glow-grad">
                  <stop offset="0" stopColor="var(--dy-flame)" stopOpacity="0.62" />
                  <stop offset="0.4" stopColor="var(--dy-flame)" stopOpacity="0.22" />
                  <stop offset="1" stopColor="var(--dy-flame)" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="dy-spark-grad">
                  <stop offset="0" stopColor="var(--dy-flame-core)" stopOpacity="1" />
                  <stop offset="0.35" stopColor="var(--dy-flame)" stopOpacity="0.7" />
                  <stop offset="1" stopColor="var(--dy-flame)" stopOpacity="0" />
                </radialGradient>
              </defs>
              {LAMPS.map((lamp, i) => {
                const w = wickOf(lamp);
                return (
                  <g key={i} className="dy-diya" data-lit={litCount > i ? "" : undefined}>
                    <ellipse className="dy-glow" cx={lamp.x} cy={r2(lamp.y + 6 * lamp.s)} rx={r2(78 * lamp.s)} ry={r2(30 * lamp.s)} fill="url(#dy-glow-grad)" />
                    <circle className="dy-glow" cx={w.x} cy={r2(w.y - 10 * lamp.s)} r={r2(40 * lamp.s)} fill="url(#dy-glow-grad)" />
                    <g transform={`translate(${w.x.toFixed(1)} ${w.y.toFixed(1)}) scale(${r2(lamp.s * 1.25)})`}>
                      <g className="dy-flame">
                        <g className="dy-flicker" style={flicker[i]}>
                          <Flame />
                        </g>
                      </g>
                    </g>
                  </g>
                );
              })}
              <g className="dy-ember">
                <circle cx={r2(firstWick.x + 0.4)} cy={r2(firstWick.y - 1)} r="7" fill="url(#dy-spark-grad)" opacity="0.55" />
                <circle cx={r2(firstWick.x + 0.4)} cy={r2(firstWick.y - 0.8)} r="2.4" fill="var(--dy-ember)" />
              </g>
              <g ref={spark} className="dy-spark" style={{ opacity: 0 }}>
                <circle r="9" fill="url(#dy-spark-grad)" />
                <circle r="1.8" fill="var(--dy-flame-core)" />
              </g>
            </svg>

            {current !== "open" ? (
              <>
                <button
                  ref={button}
                  type="button"
                  data-wm-open
                  className="dy-gatebtn"
                  style={{ left: `${r2(((first.x + 4) / FLOOR.width) * 100)}%`, top: `${r2(((first.y - 8) / FLOOR.height) * 100)}%` }}
                  aria-label={current === "lighting" ? COPY.skipLabel : COPY.openLabel}
                  onClick={light}
                />
                <p className="dy-hint" style={{ left: `${r2(((first.x + 4) / FLOOR.width) * 100)}%`, top: `${r2(((first.y + 20) / FLOOR.height) * 100)}%` }} aria-hidden="true">
                  {COPY.hint}
                </p>
              </>
            ) : null}
          </div>
        </header>

        <div className="dy-page" inert={current !== "open"}>
          {children}
        </div>
      </div>
    </MotionConfig>
  );
}
