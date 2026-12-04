"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { TIMING } from "./config";

/**
 * The loom: the one piece of the page that moves.
 *
 * 1. The weave. The stage is published as data-ks-stage on the root —
 *    "closed" (names on bare ivory, a stub of zari at the top), "weaving"
 *    (the border runs down the selvedge and around the names; kasavu.css
 *    times every leg from the hero's measured proportions so the thread
 *    travels at one speed), "open" (final, nothing animating). skipIntro and
 *    pages without a hero start at "open".
 *
 * 2. The selvedge. Below the hero one zari line runs down the page. Its tip
 *    follows the reader — about three quarters down the viewport — moved with
 *    a transform only. Anything that branches off it (heading rules, event
 *    knots, the gallery frame) carries data-ks-knot and is marked data-on once
 *    the tip has passed, so it is woven in as the thread arrives.
 */

type Stage = "closed" | "weaving" | "open";

const LoomContext = createContext<{ stage: Stage; open: () => void }>({ stage: "open", open: () => {} });

const TIP = 0.72;

export function Loom({ gate, className, style, children }: { gate: boolean; className: string; style: CSSProperties; children: ReactNode }) {
  const [stage, setStage] = useState<Stage>("closed");
  const current: Stage = gate ? stage : "open";
  const root = useRef<HTMLDivElement>(null);
  const stageRef = useRef(current);
  useEffect(() => {
    stageRef.current = current;
  }, [current]);

  const open = useCallback(() => {
    if (stageRef.current !== "closed") return;
    stageRef.current = "weaving";
    // Measure the hero so every leg of the border runs at the thread's one speed.
    const hero = root.current?.querySelector<HTMLElement>("[data-ks-hero]");
    const frame = root.current?.querySelector<HTMLElement>("[data-ks-frame]");
    if (hero && frame) {
      const h = hero.getBoundingClientRect();
      const f = frame.getBoundingClientRect();
      if (h.height > 0) {
        hero.style.setProperty("--ks-ft", ((f.top - h.top) / h.height).toFixed(3));
        hero.style.setProperty("--ks-fw", (f.width / h.height).toFixed(3));
        hero.style.setProperty("--ks-fh", (f.height / h.height).toFixed(3));
      }
    }
    setStage("weaving");
  }, []);

  useEffect(() => {
    if (stage !== "weaving") return;
    const id = window.setTimeout(() => setStage("open"), TIMING.settle);
    return () => window.clearTimeout(id);
  }, [stage]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let frame = 0;

    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const tip = vh * TIP;
      const doc = document.documentElement;
      const atEnd = window.scrollY + vh >= doc.scrollHeight - 4;

      const run = el.querySelector<HTMLElement>("[data-ks-run]");
      const thread = run?.firstElementChild as HTMLElement | null;
      if (run && thread) {
        const r = run.getBoundingClientRect();
        const p = atEnd ? 1 : Math.min(1, Math.max(0, (tip - r.top) / Math.max(1, r.height)));
        thread.style.transform = `translate3d(0, ${((p - 1) * 100).toFixed(2)}%, 0)`;
      }
      el.querySelectorAll<HTMLElement>("[data-ks-knot]").forEach((knot) => {
        if (knot.dataset.on === "true") return;
        if (atEnd || knot.getBoundingClientRect().top < tip) knot.dataset.on = "true";
      });

      // A guest who scrolls past the closed hero gets the invitation open, never a stuck page.
      if (stageRef.current === "closed" && window.scrollY > vh * 0.2) open();
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // The editor's live preview re-renders on every keystroke; sections come and go.
    const observer = new ResizeObserver(schedule);
    observer.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer.disconnect();
    };
  }, [open]);

  return (
    <LoomContext.Provider value={{ stage: current, open }}>
      <div ref={root} className={className} style={style} data-ks-stage={current}>
        <noscript>
          <style>{`[data-ks-stage] .ks-seg>i,[data-ks-run]>i{transform:none!important;opacity:1!important}[data-ks-stage] .ks-after{opacity:1!important;transform:none!important}[data-ks-stage] .ks-knot-mark{opacity:1!important;transform:rotate(45deg)!important}[data-ks-stage] .ks-fringe i{transform:rotate(var(--r,0deg))!important}.ks-open-wrap{display:none!important}`}</style>
        </noscript>
        {children}
      </div>
    </LoomContext.Provider>
  );
}

/** The intro's one control. Gone once the weave starts. */
export function OpenButton({ label }: { label: string }) {
  const { stage, open } = useContext(LoomContext);
  if (stage !== "closed") return null;
  return (
    <div className="ks-open-wrap">
      <button
        type="button"
        data-wm-open
        className="ks-open"
        onClick={(event) => {
          const hadFocus = document.activeElement === event.currentTarget;
          open();
          if (hadFocus) document.querySelector<HTMLElement>("[data-ks-names]")?.focus({ preventScroll: true });
        }}
      >
        {label}
      </button>
    </div>
  );
}
