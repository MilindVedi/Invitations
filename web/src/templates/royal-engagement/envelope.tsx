"use client";

import { MotionConfig, motion, useAnimate, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useId, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { EASE_IN_OUT, EASE_OUT } from "./config";
import { archPath, BeadedRule, Rosette, WaxSeal } from "./ornaments";
import { Petals } from "./petals";

/**
 * The opening. The page is rendered underneath from the start (for link
 * previews and no-JS readers); the velvet envelope sits over it until the guest
 * presses the seal. One continuous sequence then plays:
 *
 *   seal cracks → flap swings open (3D) → card rises from the pocket →
 *   the card dissolves into the real page while petals fall.
 *
 * The stage is published as data-rv-stage on the wrapper, and the hero's own
 * entrance (CSS, royal.css) keys off it — so the hand-off is seamless.
 */

type Stage = "sealed" | "opening" | "revealing" | "open";

const shape = (d: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'><path d='${d}' fill='#000'/></svg>`)}")`;

/** The flap is an ogee — a palace arch turned upside down. */
const FLAP = "M0 0 H100 V3 C80 28 62 60 50 100 C38 60 20 28 0 3 Z";
/** The front panel rises to the top corners with a V-cut the closed flap covers, like a real lifafa. */
const POCKET = "M0 0 C18 10 36 24 50 37 C64 24 82 10 100 0 V100 H0 Z";
const MASKS = { "--rv-flap-mask": shape(FLAP), "--rv-pocket-mask": shape(POCKET) } as CSSProperties;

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

export interface EnvelopeProps {
  couple: [string, string] | null;
  title: string;
  initials: [string, string] | null;
  invocation?: string;
  subtitle?: string;
  invitedLine: string;
  hint: string;
  openLabel: string;
  /** sessionStorage key: once opened, a reload in the same session goes straight to the page. Null = always show. */
  rememberKey: string | null;
  /** Start open (the editor's live preview) — same path as a guest who opened it before. */
  skipIntro?: boolean;
  children: ReactNode;
}

export function EnvelopeGate(props: EnvelopeProps) {
  const { rememberKey, children } = props;
  const openedBefore = useOpenedBefore(rememberKey);
  const [stage, setStage] = useState<Stage>("sealed");
  const [burst, setBurst] = useState(false);
  const current: Stage = (openedBefore || props.skipIntro) && stage === "sealed" ? "open" : stage;

  // The page must not scroll behind the envelope.
  useEffect(() => {
    if (current === "open") return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [current]);

  return (
    // "user": for people who prefer reduced motion, Motion skips movement but keeps
    // fades — without changing what is rendered, so server and client markup agree.
    <MotionConfig reducedMotion="user">
    <div data-rv-stage={current}>
      <noscript>
        <style>{`.rv-gate{display:none!important}[data-rv-stage] .rv-page,[data-rv-stage] .rv-enter,[data-rv-stage] .rv-name{opacity:1!important;transform:none!important;filter:none!important}[data-rv-stage] .rv-shutters{clip-path:none!important}[data-rv-stage] .rv-hero .rv-draw{stroke-dashoffset:0!important}[data-rv-stage] .rv-hero .rv-fill{opacity:1!important}.rv-reveal .rv-reveal-window{clip-path:none!important}`}</style>
      </noscript>
      <div className="rv-page" inert={current === "sealed" || current === "opening"}>
        {children}
      </div>
      {current === "revealing" || current === "open" ? <Petals burst={burst} /> : null}
      {current !== "open" ? (
        <Envelope
          {...props}
          stage={current}
          onStage={(next) => {
            if (next === "opening" && rememberKey) {
              try {
                sessionStorage.setItem(rememberKey, "1");
              } catch {
                // Private mode: the envelope simply shows again next time.
              }
            }
            if (next === "revealing") setBurst(true);
            setStage(next);
          }}
        />
      ) : null}
    </div>
    </MotionConfig>
  );
}

function Envelope({
  couple,
  title,
  initials,
  invocation,
  subtitle,
  invitedLine,
  hint,
  openLabel,
  stage,
  onStage,
}: EnvelopeProps & { stage: Stage; onStage: (stage: Stage) => void }) {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const reduce = useReducedMotion();
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");

  const open = useCallback(async () => {
    if (stage === "opening") {
      // A second press skips the rest of the sequence.
      onStage("open");
      return;
    }
    if (stage !== "sealed") return;
    onStage("opening");

    if (reduce) {
      await animate(scope.current, { opacity: 0 }, { duration: 0.4, ease: "easeOut" });
      onStage("open");
      return;
    }

    await animate([
      ["[data-hint]", { opacity: 0 }, { duration: 0.2 }],
      ["[data-seal-top]", { y: -5, rotate: -8 }, { duration: 0.32, ease: EASE_OUT, at: "<" }],
      ["[data-seal-bottom]", { y: 6, rotate: 7 }, { duration: 0.32, ease: EASE_OUT, at: "<" }],
      // The swing is one motion split at 90°: accelerating up to the vertical…
      ["[data-flap]", { rotateX: 90, transformPerspective: 1400 }, { duration: 0.34, ease: [0.45, 0, 0.8, 0.35], at: "+0.05" }],
    ]);
    // …past which the flap belongs behind the card that is about to rise.
    const flap = scope.current?.querySelector<HTMLElement>("[data-flap]");
    if (flap) flap.style.zIndex = "2";
    await animate([
      ["[data-flap]", { rotateX: 178, transformPerspective: 1400 }, { duration: 0.5, ease: [0.2, 0.65, 0.35, 1] }],
      ["[data-seal-bottom]", { opacity: 0, y: 18 }, { duration: 0.45, at: "<" }],
      ["[data-card]", { y: "-56%" }, { duration: 1.05, ease: EASE_IN_OUT, at: "-0.25" }],
    ]);

    onStage("revealing");
    await animate([
      ["[data-body]", { y: 70, opacity: 0 }, { duration: 0.8, ease: EASE_OUT }],
      ["[data-card]", { scale: 1.45, opacity: 0, filter: "blur(10px)" }, { duration: 0.9, ease: EASE_OUT, at: "<" }],
      ["[data-backdrop]", { opacity: 0 }, { duration: 0.95, ease: "easeOut", at: "<" }],
    ]);
    onStage("open");
  }, [animate, onStage, reduce, scope, stage]);

  const names = couple ? `${couple[0]} & ${couple[1]}` : title;

  return (
    <div ref={scope} className="rv-gate" role="dialog" aria-modal="true" aria-label={names} onClick={stage === "opening" ? open : undefined}>
      <div data-backdrop className="rv-gate-backdrop rv-velvet" />

      <div className="relative flex flex-col items-center gap-7 px-6">
        <motion.div
          className="rv-envelope"
          style={{ ...MASKS, containerType: "inline-size" }}
          initial={{ opacity: 0, y: 36, rotate: -1.8, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
          transition={{ duration: 1.2, ease: EASE_OUT, delay: 0.15 }}
        >
          <div data-body className="rv-env-shadow" />
          <button type="button" className="rv-seal-button" data-wm-open onClick={open} aria-label={openLabel} disabled={stage !== "sealed" && stage !== "opening"}>
            <span className="rv-seal-ring" />
          </button>
          <div data-body className="rv-env-lining" />

          {/* The card waiting inside — a miniature of the page it will become. */}
          <div data-card className="rv-env-card rv-paper flex flex-col items-center px-[8%] pt-[9%] text-center">
            {invocation ? <p className="text-[3.4cqi] text-rv-zari-deep">{invocation}</p> : null}
            <svg viewBox="-16 -18 132 140" className="mt-[5%] w-[30%]" aria-hidden="true">
              <path d={archPath({ w: 100, h: 120, lobes: 7 })} fill="none" stroke="var(--rv-zari-deep)" strokeWidth="1.4" />
              <path d={archPath({ x: -9, y: -11, w: 118, h: 131 })} fill="none" stroke="var(--rv-zari)" strokeWidth="2" strokeDasharray="0 6" strokeLinecap="round" />
            </svg>
            <div className="mt-[6%] flex flex-col items-center gap-[1.5cqi]">
              {couple ? (
                <>
                  <span className="rv-display text-[9cqi] text-rv-ink">{couple[0]}</span>
                  <Rosette size={14} />
                  <span className="rv-display text-[9cqi] text-rv-ink">{couple[1]}</span>
                </>
              ) : (
                <span className="rv-display text-[8cqi] text-rv-ink">{title}</span>
              )}
            </div>
            {subtitle ? <p className="mt-[3%] text-[3.8cqi] italic text-rv-ink-soft">{subtitle}</p> : null}
          </div>

          <div data-body className="rv-env-pocket rv-velvet">
            <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path className="rv-trim" style={{ "--d": "600ms" } as CSSProperties} d="M4 3.5 C21 13 37.5 26.5 50 40 C62.5 26.5 79 13 96 3.5 V96.5 H4 Z" fill="none" stroke="var(--rv-zari)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
              <path d="M8 8 C24 16.5 39 28.5 50 43.5 C61 28.5 76 16.5 92 8 V93 H8 Z" fill="none" stroke="var(--rv-zari)" strokeOpacity="0.8" strokeWidth="1.6" strokeDasharray="0 5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </svg>
            <div data-seal-bottom className="rv-seal" style={{ top: "48%" }}>
              <div className="rv-seal-press h-full w-full">
                <WaxSeal initials={initials} idPrefix={`${id}b`} half="bottom" className="h-full w-full" />
              </div>
            </div>
            <div className="absolute inset-x-[12%] top-[67%] flex flex-col items-center gap-[2.2cqi] text-center">
              <p className="text-[3.6cqi] italic leading-snug text-rv-zari-light/85">{invitedLine}</p>
              <p className="rv-display text-[7.4cqi] leading-tight text-rv-zari-light">{names}</p>
              <BeadedRule tone="velvet" width={150} className="mt-[1cqi] w-[46%] h-auto opacity-90" />
            </div>
          </div>

          <div data-flap className="rv-env-flap">
            <div className="rv-flap-face rv-flap-front">
              <div className="rv-flap-shape rv-velvet" style={{ backgroundColor: "var(--rv-velvet-lit)" }} />
              <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <path className="rv-trim" style={{ "--d": "450ms" } as CSSProperties} d="M4 2.2 H96 V4.4 C77 28.5 60.5 58 50 91 C39.5 58 23 28.5 4 4.4 Z" fill="none" stroke="var(--rv-zari)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                <path d="M9 5.2 H91 V6.4 C73.5 29.5 59 56.5 50 83 C41 56.5 26.5 29.5 9 6.4 Z" fill="none" stroke="var(--rv-zari)" strokeOpacity="0.8" strokeWidth="1.6" strokeDasharray="0 5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              </svg>
              <div data-seal-top className="rv-seal" style={{ top: "100%" }}>
                <div className="rv-seal-press h-full w-full">
                  <WaxSeal initials={initials} idPrefix={`${id}t`} half="top" className="h-full w-full" />
                </div>
              </div>
            </div>
            <div className="rv-flap-face rv-flap-back">
              <div className="rv-flap-shape" />
            </div>
          </div>
        </motion.div>

        <motion.p
          data-hint
          className="text-[1.02rem] italic tracking-[0.01em] text-rv-zari-light/90"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE_OUT, delay: 1.5 }}
        >
          {hint}
        </motion.p>
      </div>
    </div>
  );
}
