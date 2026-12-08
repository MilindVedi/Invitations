"use client";

import { MotionConfig } from "motion/react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { PressBack, PressFront, Punch, Sill, WindowArch } from "./art";
import { COPY, TIMING } from "./config";

/**
 * The booking window and its gate. The hero *is* the gate: the guest taps
 * the dating press; the card feeds out of the slot, the ram thunks the date
 * into it, the card comes through the window to them and the TC's punch
 * clips it. All of that is CSS keyframes keyed off data-tk-stage (ticket.css)
 * with delays from TIMING; this component only moves between stages. The page
 * below is in the DOM throughout, inert and scroll-locked until it opens.
 */

type Stage = "closed" | "issuing" | "open";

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

const ms = (n: number) => `${n}ms`;
const TIMING_VARS = {
  "--tk-feed": ms(TIMING.feed[1] - TIMING.feed[0]),
  "--tk-press-at": ms(TIMING.press[0]),
  "--tk-press": ms(TIMING.press[1] - TIMING.press[0]),
  "--tk-deliver-at": ms(TIMING.deliver[0]),
  "--tk-deliver": ms(TIMING.deliver[1] - TIMING.deliver[0]),
  "--tk-punch-at": ms(TIMING.punch[0]),
  "--tk-punch": ms(TIMING.punch[1] - TIMING.punch[0]),
  "--tk-clip-at": ms(TIMING.clip),
} as CSSProperties;

export interface BookingProps {
  /** Above the window: invocation and who is inviting. Visible from the start. */
  before: ReactNode;
  /** The ticket card. */
  card: ReactNode;
  /** Title and subtitle, under the window. */
  after: ReactNode;
  skipIntro?: boolean;
  /** sessionStorage key; null = always start closed (previews). */
  rememberKey: string | null;
  children: ReactNode;
}

export function Booking({ before, card, after, skipIntro = false, rememberKey, children }: BookingProps) {
  const openedBefore = useOpenedBefore(rememberKey);
  const [stage, setStage] = useState<Stage>("closed");
  const current: Stage = (openedBefore || skipIntro) && stage === "closed" ? "open" : stage;

  const timer = useRef<number | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const hadFocus = useRef(false);

  // Nothing scrolls behind the closed window.
  useEffect(() => {
    if (current === "open") return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    const rect = button.current?.getBoundingClientRect();
    if (rect && rect.bottom > window.innerHeight) window.scrollTo(0, window.scrollY + rect.bottom - window.innerHeight + 12);
    return () => {
      root.style.overflow = previous;
    };
  }, [current]);

  // A keyboard user continues from the hero text, not from nowhere.
  useEffect(() => {
    if (current === "open" && hadFocus.current) {
      hadFocus.current = false;
      text.current?.focus({ preventScroll: true });
    }
  }, [current]);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const open = useCallback(() => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
    hadFocus.current = document.activeElement === button.current;
    setStage("open");
  }, []);

  const issue = useCallback(() => {
    if (stage === "issuing") {
      // A second tap hands the ticket over at once.
      open();
      return;
    }
    if (stage !== "closed") return;
    if (rememberKey) {
      try {
        sessionStorage.setItem(rememberKey, "1");
      } catch {
        // Private mode: the window is simply closed again next time.
      }
    }
    setStage("issuing");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timer.current = window.setTimeout(open, reduced ? TIMING.reduced : TIMING.open);
  }, [open, rememberKey, stage]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="tk-booking" data-tk-stage={current} style={TIMING_VARS}>
        <noscript>
          <style>{`.tk-cardwrap{transform:rotate(-2deg)!important;z-index:4!important}.tk-stamp,.tk-hole{opacity:1!important}.tk-gatebtn,.tk-hint{display:none!important}`}</style>
        </noscript>

        <header className="tk-hero">
          <div ref={text} tabIndex={-1} className="tk-hero-text">
            <div className="tk-before">{before}</div>
            <div className="tk-after">{after}</div>
          </div>

          <div className="tk-scene">
            <div className="tk-shake">
              <div className="tk-window">
                <WindowArch />
                <PressBack className="tk-press tk-press-back" />
                <Sill />
              </div>

              <div className="tk-cardwrap">
                {card}
                <div className="tk-punch-at" aria-hidden="true">
                  <div className="tk-punch">
                    <Punch className="h-auto w-full" />
                  </div>
                  <span className="tk-chad" />
                </div>
              </div>

              <PressFront className="tk-press tk-press-front" />
            </div>

            {current !== "open" ? (
              <>
                <button
                  ref={button}
                  type="button"
                  data-wm-open
                  className="tk-gatebtn"
                  aria-label={current === "issuing" ? COPY.skipLabel : COPY.openLabel}
                  onClick={issue}
                />
                <p className="tk-hint" aria-hidden="true">
                  {COPY.hint}
                </p>
              </>
            ) : null}
          </div>
        </header>

        <div className="tk-page" inert={current !== "open"}>
          {children}
        </div>
      </div>
    </MotionConfig>
  );
}
