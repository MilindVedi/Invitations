"use client";

import { AnimatePresence, MotionConfig, motion, useAnimate, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { BUNCH, COPY, EASE_IN_OUT, EASE_OUT, SMALL_BALLOONS, SPRING_SQUASH, SPRING_TAG } from "./config";
import { Burst } from "./confetti";
import type { PopKind, PopTag } from "./model";
import { BALLOON_KNOT, BALLOON_RATIO, BalloonShape, Cloud, Hills, PopStar, Sun, type Paper } from "./paper";

/**
 * The opening: a bunch of balloons over the page. The page is rendered
 * underneath from the start (link previews, no-JS readers) but hidden and
 * inert until the big balloon is popped (or the guest skips). The stage is
 * published as data-bp-stage, and the hero's pop-up entrance (balloon.css)
 * keys off it, so the hand-off is one movement.
 */

type Stage = "closed" | "opening" | "open";

const noopSubscribe = () => () => {};

function useOpenedBefore(key: string | null): boolean {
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

export interface GateProps {
  names: string;
  lead: string;
  milestone?: string;
  initial: string;
  pops: PopTag[];
  seed: number;
  /** sessionStorage key: once opened, a reload in the same session goes straight to the page. Null = always show. */
  rememberKey: string | null;
  /** Start open: no gate, no pop-up entrance, nothing inert (the editor's live preview). */
  skipIntro?: boolean;
  children: ReactNode;
}

export function BalloonGate(props: GateProps) {
  const { rememberKey, children, seed, skipIntro = false } = props;
  const openedBefore = useOpenedBefore(rememberKey);
  const [stage, setStage] = useState<Stage>("closed");
  const [burstAt, setBurstAt] = useState<{ x: number; y: number } | null>(null);
  const current: Stage = (skipIntro || openedBefore) && stage === "closed" ? "open" : stage;

  // The page must not scroll behind the balloons.
  useEffect(() => {
    if (current === "open") return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [current]);

  // The screen-wide confetti is finished after ~2.5s; take it out of the DOM.
  useEffect(() => {
    if (!burstAt) return;
    const id = window.setTimeout(() => setBurstAt(null), 3200);
    return () => window.clearTimeout(id);
  }, [burstAt]);

  const onStage = useCallback(
    (next: Stage) => {
      if (next === "opening" && rememberKey) {
        try {
          sessionStorage.setItem(rememberKey, "1");
        } catch {
          // Private mode: the balloons simply show again next time.
        }
      }
      setStage(next);
    },
    [rememberKey],
  );

  return (
    // "user": for people who prefer reduced motion, Motion skips movement but keeps
    // fades — without changing what is rendered, so server and client markup agree.
    <MotionConfig reducedMotion="user">
      <div data-bp-stage={current} data-bp-instant={skipIntro ? "" : undefined}>
        <noscript>
          <style>{`.bp-gate{display:none!important}.bp-page{opacity:1!important}.bp-pop,.bp-rise{opacity:1!important;transform:none!important;animation:none!important}`}</style>
        </noscript>
        <div className="bp-page" inert={current !== "open"}>
          {children}
        </div>
        {burstAt ? (
          <div className="bp-screen-burst" style={{ left: burstAt.x, top: burstAt.y }} aria-hidden="true">
            <PopStar className="bp-popstar bp-popstar-big" />
            <Burst seed={seed + 99} count={64} reach={62} unit="vmax" fall="70vh" />
          </div>
        ) : null}
        {current !== "open" ? <Gate {...props} stage={current} onStage={onStage} onBurst={setBurstAt} /> : null}
      </div>
    </MotionConfig>
  );
}

function stringPath(x: number, y: number): string {
  const { knot } = BUNCH;
  const bend = x < knot.x ? -5 : x > knot.x ? 5 : 0;
  return `M${x} ${y}Q${((x + knot.x) / 2 + bend).toFixed(1)} ${((y + knot.y) / 2).toFixed(1)} ${knot.x} ${knot.y}`;
}

const pct = (v: number, of: number) => `${((v / of) * 100).toFixed(3)}%`;

/** Each balloon sways about the knot on its own clock; its string layer uses the same one. */
const smallSway = (i: number) => ({ "--bob-dur": `${3.4 + i * 0.7}s`, "--bob-delay": `${-i * 1.3}s`, "--bob-amp": "2.6deg" }) as CSSProperties;
const BIG_SWAY = { "--bob-dur": "4.6s", "--bob-delay": "-0.8s", "--bob-amp": "1.2deg" } as CSSProperties;

/** The balloon's box inside the bunch, placed so its knot sits at (x, y). */
function balloonBox(x: number, y: number, w: number): CSSProperties {
  const { box } = BUNCH;
  const h = w * BALLOON_RATIO;
  return {
    left: pct(x - w / 2, box.w),
    top: pct(y - h * BALLOON_KNOT, box.h),
    width: pct(w, box.w),
    height: pct(h, box.h),
  };
}

function Gate({
  names,
  lead,
  milestone,
  initial,
  pops,
  seed,
  stage,
  onStage,
  onBurst,
}: GateProps & { stage: Stage; onStage: (stage: Stage) => void; onBurst: (at: { x: number; y: number }) => void }) {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const reduce = useReducedMotion();
  const [popped, setPopped] = useState<PopKind[]>([]);
  const [announce, setAnnounce] = useState("");
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const bigRef = useRef<HTMLButtonElement>(null);

  const smalls = pops.slice(0, 3);
  const layout = BUNCH.small[smalls.length] ?? [];
  const isPopped = (tag: PopTag) => popped.includes(tag.kind);
  const remaining = smalls.filter((tag) => !isPopped(tag)).length;
  const hint = smalls.length === 0 ? COPY.gateHintOnly : remaining > 0 ? COPY.gateHint : COPY.gateHintBig;

  const popSmall = (i: number) => {
    const tag = smalls[i];
    if (!tag || isPopped(tag) || stage !== "closed") return;
    const hadFocus = document.activeElement === buttons.current[i];
    setPopped((list) => [...list, tag.kind]);
    setAnnounce(tag.spoken);
    if (hadFocus) {
      // The balloon leaves; keep the keyboard in the bunch.
      requestAnimationFrame(() => {
        const next = smalls.findIndex((t, j) => j !== i && !popped.includes(t.kind));
        (next >= 0 ? buttons.current[next] : bigRef.current)?.focus();
      });
    }
  };

  const open = useCallback(
    async (withPop: boolean) => {
      if (stage === "opening") {
        // A second tap skips the rest of the sequence.
        onStage("open");
        return;
      }
      if (stage !== "closed") return;
      const root = scope.current;
      if (!root) return;
      if (withPop && bigRef.current && !reduce) {
        const rect = bigRef.current.getBoundingClientRect();
        onBurst({ x: rect.left + rect.width / 2, y: rect.top + rect.height * 0.42 });
      }
      onStage("opening");

      if (reduce) {
        await animate(root, { opacity: 0 }, { duration: 0.35, ease: "easeOut" });
        onStage("open");
        return;
      }

      // Let go of the knot: unpopped balloons float off the top, tags drop.
      const flights: Promise<unknown>[] = [];
      root.querySelectorAll<HTMLElement>("[data-release='up']").forEach((el, i) => {
        flights.push(
          Promise.resolve(animate(el, { y: "-125vh", x: i % 2 ? 24 : -24, rotate: i % 2 ? 7 : -7 }, { duration: 1.5, ease: EASE_IN_OUT, delay: 0.06 + i * 0.08 })),
        );
      });
      root.querySelectorAll<HTMLElement>("[data-release='down']").forEach((el, i) => {
        flights.push(
          Promise.resolve(animate(el, { y: "65vh", rotate: i % 2 ? 16 : -12, opacity: 0 }, { duration: 0.8, ease: EASE_IN_OUT, delay: 0.05 * i })),
        );
      });

      await animate([
        ["[data-big]", withPop ? { scale: 1.22, opacity: 0 } : { opacity: 0 }, { duration: withPop ? 0.13 : 0.3, ease: EASE_OUT }],
        ["[data-strings]", { opacity: 0 }, { duration: 0.25, at: 0 }],
        ["[data-gate-copy]", { opacity: 0, y: -10 }, { duration: 0.3, at: 0.04 }],
        ["[data-gate-hills]", { y: "105%" }, { duration: 0.8, ease: EASE_IN_OUT, at: 0.12 }],
        ["[data-cloud-l]", { x: "-75vw" }, { duration: 0.9, ease: EASE_IN_OUT, at: 0.1 }],
        ["[data-cloud-r]", { x: "75vw" }, { duration: 0.9, ease: EASE_IN_OUT, at: 0.1 }],
        ["[data-gate-sun]", { y: "-45vh" }, { duration: 0.9, ease: EASE_IN_OUT, at: 0.1 }],
        ["[data-gate-sky]", { opacity: 0 }, { duration: 0.6, ease: "easeOut", at: 0.5 }],
      ]);
      await Promise.all(flights);
      onStage("open");
    },
    [animate, onBurst, onStage, reduce, scope, stage],
  );

  useEffect(() => {
    if (stage !== "closed") return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") void open(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, stage]);

  const { box, knot, big } = BUNCH;
  const origin = { "--ox": pct(knot.x, box.w), "--oy": pct(knot.y, box.h) } as CSSProperties;

  return (
    <div
      ref={scope}
      className="bp-gate"
      role="dialog"
      aria-modal="true"
      aria-label={names}
      onClick={stage === "opening" ? () => onStage("open") : undefined}
    >
      <div data-gate-sky className="bp-gate-sky bp-sky" />
      <div data-gate-sun className="bp-gate-sun">
        <Sun className="h-full w-full" />
      </div>
      <div data-cloud-l className="bp-gate-cloud bp-gate-cloud-l">
        <Cloud className="w-full" />
      </div>
      <div data-cloud-r className="bp-gate-cloud bp-gate-cloud-r">
        <Cloud flip className="w-full" />
      </div>
      <div data-gate-hills className="bp-gate-hills">
        <Hills className="h-full" />
      </div>

      <div className="bp-gate-inner">
        <motion.header
          data-gate-copy
          className="bp-gate-copy"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.1 }}
        >
          <p className="bp-gate-lead">{lead}</p>
          <p className="bp-display bp-letters bp-gate-name">{names}</p>
        </motion.header>

        <motion.div
          className="bp-bunch"
          style={{ aspectRatio: `${box.w} / ${box.h}` }}
          initial={{ opacity: 0, y: 70 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: EASE_OUT, delay: 0.2 }}
        >
          {/* Strings on their own layers behind everything, swaying in step with their balloons. */}
          {[...smalls.map((tag, i) => ({ key: tag.kind, pos: layout[i], sway: smallSway(i) })), { key: "big", pos: big, sway: BIG_SWAY }].map(({ key, pos, sway }) =>
            pos ? (
              <div key={`string-${key}`} className="bp-slot" style={origin}>
                <div className="bp-sway" style={sway}>
                  <svg data-strings className="bp-strings" viewBox={`0 0 ${box.w} ${box.h}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
                    <path d={stringPath(pos.x, pos.y)} />
                  </svg>
                </div>
              </div>
            ) : null,
          )}

          {smalls.map((tag, i) => {
            const pos = layout[i];
            if (!pos) return null;
            const done = isPopped(tag);
            const paper: Paper = SMALL_BALLOONS[i % SMALL_BALLOONS.length];
            return (
              <div key={tag.kind} className="bp-slot" data-release={done ? "down" : "up"} style={origin}>
                <div className="bp-sway" style={smallSway(i)}>
                  <div className="bp-balloon-box" style={balloonBox(pos.x, pos.y, pos.w)}>
                    <AnimatePresence initial={false}>
                      {done ? (
                        <motion.div
                          key="tag"
                          className={`bp-tag ${tag.long ? "bp-tag-long" : ""}`}
                          initial={{ opacity: 0, scale: 0.6, rotate: i % 2 ? 14 : -14 }}
                          animate={{ opacity: 1, scale: 1, rotate: i % 2 ? 3 : -3 }}
                          transition={{ ...SPRING_TAG, delay: 0.05 }}
                        >
                          <span className="bp-tag-label">{tag.label}</span>
                          <span className={tag.long ? "bp-tag-value-long" : "bp-display bp-tag-value"}>{tag.value}</span>
                        </motion.div>
                      ) : (
                        <motion.button
                          key="balloon"
                          ref={(el) => {
                            buttons.current[i] = el;
                          }}
                          type="button"
                          className="bp-balloon"
                          aria-label={COPY.popLabel[tag.kind]}
                          onClick={() => popSmall(i)}
                          disabled={stage !== "closed"}
                          whileTap={{ scaleX: 1.1, scaleY: 0.86 }}
                          transition={SPRING_SQUASH}
                          exit={{ scale: 1.3, opacity: 0, transition: { duration: 0.12, ease: EASE_OUT } }}
                        >
                          <BalloonShape paper={paper} className="h-full w-full" />
                        </motion.button>
                      )}
                    </AnimatePresence>
                    {done ? (
                      <div className="bp-pop-burst" aria-hidden="true">
                        <PopStar className="bp-popstar" />
                        <Burst seed={seed + i * 17} count={22} reach={96} unit="px" fall="90px" />
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })}

          {/* The big balloon, in front, carrying the age. */}
          <div className="bp-slot" data-release="up" style={origin}>
            <div className="bp-sway" style={BIG_SWAY}>
              <div className="bp-balloon-box" style={balloonBox(big.x, big.y, big.w)}>
                <motion.button
                  ref={bigRef}
                  data-big
                  type="button"
                  className="bp-balloon bp-balloon-big"
                  aria-label={COPY.popBig}
                  onClick={() => void open(true)}
                  disabled={stage !== "closed"}
                  whileTap={{ scaleX: 1.08, scaleY: 0.9 }}
                  transition={SPRING_SQUASH}
                >
                  <BalloonShape paper="c1" className="h-full w-full" />
                  <span className={`bp-display bp-big-label ${(milestone ?? initial).length > 2 ? "bp-big-label-long" : ""}`} aria-hidden="true">
                    {milestone ?? initial}
                  </span>
                </motion.button>
              </div>
            </div>
          </div>

          <div data-release="down" className="bp-bow" style={{ left: pct(knot.x, box.w), top: pct(knot.y, box.h) }} aria-hidden="true">
            <svg viewBox="-20 -12 40 30" className="h-full w-full" focusable="false">
              <path d="M0 0C-6-9-18-11-18-2C-18 6-7 5 0 0ZM0 0C6-9 18-11 18-2C18 6 7 5 0 0Z" fill="var(--bp-c1)" />
              <path d="M-1 1L-7 16M1 1L7 16" stroke="var(--bp-c1-deep)" strokeWidth="2.4" strokeLinecap="round" />
              <circle r="3.6" fill="var(--bp-c1-deep)" />
            </svg>
          </div>
        </motion.div>

        <motion.div
          data-gate-copy
          className="bp-gate-foot"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, ease: EASE_OUT, delay: 1.1 }}
        >
          <p className="bp-gate-hint" aria-live="polite">
            {hint}
          </p>
          <button type="button" data-wm-open className="bp-skip" onClick={() => void open(false)}>
            {COPY.gateSkip}
          </button>
        </motion.div>
        <p className="sr-only" aria-live="polite">
          {announce}
        </p>
      </div>
    </div>
  );
}
