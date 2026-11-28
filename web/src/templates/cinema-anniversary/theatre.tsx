"use client";

import { MotionConfig } from "motion/react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { OPENING_MS } from "./config";

/**
 * The opening. The hero is the auditorium: the sign, the pelmet, the curtain
 * and the screen. While the curtain is closed the rest of the page is inert and
 * the document does not scroll. Pressing the ticket plays the whole sequence
 * (CSS in cinema.css, keyed off data-ss-stage):
 *
 *   closed → opening (bulbs chase on, sign lights, curtains draw, title projects) → open
 *
 * A second tap, Escape or Enter during the opening jumps to the end. Opening is
 * remembered per slug for the session. With skipIntro the stage starts open.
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

/** False on the server and during hydration — so the page is never inert for readers without JavaScript. */
function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

export interface TheatreProps {
  skipIntro: boolean;
  rememberKey: string | null;
  /** The lit sign above the proscenium (bulbs + words). */
  marquee: ReactNode;
  /** The pelmet's centre piece (initials in the fan). */
  pelmet: ReactNode;
  /** What the projector throws on the screen: the title card. */
  screen: ReactNode;
  /** The stage front once open: date and place. */
  apron: ReactNode;
  /** The seat backs in front of the guest. */
  seats: ReactNode;
  ticketLabel: string;
  ticketSmall: string;
  hint: string;
  openLabel: string;
  children: ReactNode;
}

export function Theatre(props: TheatreProps) {
  const { skipIntro, rememberKey, children } = props;
  const openedBefore = useOpenedBefore(rememberKey);
  const hydrated = useHydrated();
  const [stage, setStage] = useState<Stage>(skipIntro ? "open" : "closed");
  const current: Stage = (openedBefore || skipIntro) && stage === "closed" ? "open" : stage;
  const rootRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);

  const finish = useCallback(() => {
    window.clearTimeout(timer.current);
    setStage("open");
    // The ticket is gone; give keyboard and screen-reader users the title instead.
    requestAnimationFrame(() => rootRef.current?.querySelector<HTMLElement>("[data-ss-title]")?.focus({ preventScroll: true }));
  }, []);

  const open = useCallback(() => {
    if (current === "opening") return finish();
    if (current !== "closed") return;
    if (rememberKey) {
      try {
        sessionStorage.setItem(rememberKey, "1");
      } catch {
        // Private mode: the curtain simply closes again next visit.
      }
    }
    setStage("opening");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timer.current = window.setTimeout(finish, reduce ? 1100 : OPENING_MS);
  }, [current, finish, rememberKey]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // No scrolling behind the closed curtain; start at the top of the house.
  useEffect(() => {
    if (current === "open") return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    window.scrollTo(0, 0);
    return () => {
      root.style.overflow = previous;
    };
  }, [current]);

  // Escape / Enter skip the rest of the opening.
  useEffect(() => {
    if (current !== "opening") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        finish();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, finish]);

  return (
    <MotionConfig reducedMotion="user">
      <div ref={rootRef} className="ss-theatre" data-ss-stage={current}>
        <noscript>
          <style>{`[data-ss-stage] .ss-ticket-gate{display:none!important}[data-ss-stage] .ss-curtain{transform:var(--ss-drawn)!important;clip-path:var(--ss-drawn-clip)!important}[data-ss-stage] .ss-curtain-deep,[data-ss-stage] .ss-projection,[data-ss-stage] .ss-apron-info,[data-ss-stage] .ss-sign-lit,[data-ss-stage] .ss-bulb::after,[data-ss-stage] .ss-tieback{opacity:1!important;filter:none!important}`}</style>
        </noscript>

        <section className="ss-hero" onClick={current === "opening" ? finish : undefined}>
          <div className="ss-marquee">{props.marquee}</div>

          <div className="ss-proscenium">
            <div className="ss-pelmet">
              <div className="ss-pelmet-piece">{props.pelmet}</div>
            </div>
            <div className="ss-screen">
              <div className="ss-projection">{props.screen}</div>
            </div>
            <div className="ss-curtain ss-curtain-l" aria-hidden="true">
              <span className="ss-curtain-deep" />
            </div>
            <div className="ss-curtain ss-curtain-r" aria-hidden="true">
              <span className="ss-curtain-deep" />
            </div>
            <span className="ss-tieback ss-tieback-l" aria-hidden="true" />
            <span className="ss-tieback ss-tieback-r" aria-hidden="true" />
          </div>

          <div className="ss-apron">
            <div className="ss-apron-info">{props.apron}</div>
            {current !== "open" ? (
              <div className="ss-ticket-gate">
                <button type="button" className="ss-ticket-button" data-wm-open onClick={open} aria-label={props.openLabel}>
                  <span className="ss-ticket-punch" aria-hidden="true" />
                  <span className="ss-display text-[1.35rem] leading-none">{props.ticketLabel}</span>
                  <span className="mt-1 block text-[0.8rem] italic">{props.ticketSmall}</span>
                </button>
                <p className="ss-hint">{props.hint}</p>
              </div>
            ) : null}
          </div>

          <div className="ss-seats">{props.seats}</div>
        </section>

        <div className="ss-page" inert={hydrated && current !== "open"}>
          {children}
        </div>
      </div>
    </MotionConfig>
  );
}
