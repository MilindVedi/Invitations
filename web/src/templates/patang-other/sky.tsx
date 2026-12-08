"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Charkhi, Terraces } from "./art";
import { FLIGHT } from "./config";

/**
 * The sky: the one piece of the page that moves.
 *
 * The stage is published as data-pt-stage on the hero — "closed" (the kite
 * leans on our parapet beside the charkhi), "flying" (it lifts off), "open"
 * (it hangs high in the sky, swaying a little). skipIntro and pages without a
 * hero start at "open".
 *
 * The flight is a spring simulation run once on the tap: a handful of gusts
 * retarget the kite (rise, drift, tilt), under-damped springs carry it between
 * them, and the sampled path is played as Web Animations keyframes — transform
 * only, on the compositor. The manja is a fixed sagging curve stretched from
 * the charkhi to the kite's bridle with a scale transform, keyframed from the
 * same samples, so it stays tied on the whole way up.
 */

type Stage = "closed" | "flying" | "open";

/** Where the bridle is on the kite (fraction of the slot), and the thread's exit on the charkhi (fraction of its box). */
const BRIDLE = { x: 0.5, y: 0.38 };
const SPOOL_EXIT = { x: 37 / 44, y: 27 / 70 };

interface Geometry {
  /** Bridle at rest in the sky (no transform), hero coordinates. */
  ax: number;
  ay: number;
  /** Where the manja leaves the charkhi. */
  sx: number;
  sy: number;
  /** Offset from the sky position to the parapet. */
  rx: number;
  ry: number;
  kw: number;
}

interface Pose {
  x: number;
  y: number;
  r: number;
  s: number;
}

const ZERO: Pose = { x: 0, y: 0, r: 0, s: 1 };

const kiteTransform = (p: Pose) => `translate(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px) rotate(${p.r.toFixed(2)}deg) scale(${p.s.toFixed(4)})`;

/** The thread box is 100×100 with its origin on the charkhi; stretch it so the far corner meets the bridle. */
function threadTransform(g: Geometry, p: Pose): string {
  const dx = g.ax + p.x - g.sx;
  const dy = g.ay + p.y - g.sy;
  return `scale(${(dx / 100).toFixed(4)}, ${(-dy / 100).toFixed(4)})`;
}

function restPose(g: Geometry): Pose {
  return { x: g.rx, y: g.ry, r: FLIGHT.rest.tilt, s: FLIGHT.rest.scale };
}

/** Springs between gusts, sampled at 60 fps. Ends exactly at the sky position. */
function simulate(g: Geometry): Pose[] {
  const pose = restPose(g);
  const vel: Pose = { x: 0, y: 0, r: 0, s: 0 };
  const frames: Pose[] = [{ ...pose }];
  const sub = 4;
  const dt = 1 / 60 / sub;
  const lastAt = FLIGHT.gusts[FLIGHT.gusts.length - 1].at;
  let gust: (typeof FLIGHT.gusts)[number] = FLIGHT.gusts[0];

  for (let frame = 1; frame <= FLIGHT.maxSeconds * 60; frame++) {
    for (let k = 0; k < sub; k++) {
      const t = (frame - 1) / 60 + k * dt;
      for (const next of FLIGHT.gusts) if (t >= next.at) gust = next;
      const target: Pose = { x: g.rx * gust.rise + gust.drift * g.kw, y: g.ry * gust.rise, r: gust.tilt, s: gust.scale };
      for (const key of ["x", "y", "r", "s"] as const) {
        const spring = key === "x" || key === "y" ? FLIGHT.move : FLIGHT.turn;
        const accel = -spring.stiffness * (pose[key] - target[key]) - spring.damping * vel[key];
        vel[key] += accel * dt;
        pose[key] += vel[key] * dt;
      }
    }
    frames.push({ ...pose });
    const t = frame / 60;
    const settled =
      t > lastAt + 0.3 && Math.abs(pose.x) < 0.6 && Math.abs(pose.y) < 0.6 && Math.abs(pose.r) < 0.25 && Math.abs(vel.y) < 6 && Math.abs(vel.x) < 6;
    if (settled) break;
  }
  frames.push({ ...ZERO });
  return frames;
}

export function KiteHero({
  gate,
  kite,
  distant,
  openText,
  openLabel,
  children,
}: {
  gate: boolean;
  kite: ReactNode;
  distant: ReactNode;
  openText: string;
  openLabel: string;
  children: ReactNode;
}) {
  const [stage, setStage] = useState<Stage>("closed");
  const current: Stage = gate ? stage : "open";
  const stageRef = useRef(current);
  const hero = useRef<HTMLElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const flyer = useRef<HTMLDivElement>(null);
  const thread = useRef<SVGSVGElement>(null);
  const parapet = useRef<HTMLDivElement>(null);
  const spool = useRef<HTMLSpanElement>(null);
  const geometry = useRef<Geometry | null>(null);
  const animations = useRef<Animation[]>([]);

  useEffect(() => {
    stageRef.current = current;
  }, [current]);

  /** Read the layout (no transforms involved) and pin the thread and the parapet rest to it. */
  const measure = useCallback(() => {
    const h = hero.current;
    const sl = slot.current;
    const sp = spool.current;
    const pa = parapet.current;
    const th = thread.current;
    if (!h || !sl || !sp || !pa || !th) return;
    const hr = h.getBoundingClientRect();
    const slr = sl.getBoundingClientRect();
    const spr = sp.getBoundingClientRect();
    const par = pa.getBoundingClientRect();
    if (slr.width === 0 || spr.width === 0) return;
    const kh = slr.height;
    const g: Geometry = {
      ax: slr.left - hr.left + slr.width * BRIDLE.x,
      ay: slr.top - hr.top + kh * BRIDLE.y,
      sx: spr.left - hr.left + spr.width * SPOOL_EXIT.x,
      sy: spr.top - hr.top + spr.height * SPOOL_EXIT.y,
      rx: 0,
      ry: 0,
      kw: slr.width,
    };
    // At rest the kite leans on the parapet just left of the charkhi, its lower half hidden behind the wall.
    g.rx = g.sx - slr.width * 0.62 - g.ax;
    g.ry = par.top - hr.top - kh * 0.1 - g.ay;
    geometry.current = g;

    h.style.setProperty("--pt-rx", `${g.rx.toFixed(1)}px`);
    h.style.setProperty("--pt-ry", `${g.ry.toFixed(1)}px`);
    th.style.left = `${g.sx.toFixed(1)}px`;
    th.style.top = `${(g.sy - 100).toFixed(1)}px`;
    if (stageRef.current !== "flying") th.style.transform = threadTransform(g, stageRef.current === "closed" ? restPose(g) : ZERO);
    h.dataset.ptMeasured = "true";
  }, []);

  useLayoutEffect(() => {
    measure();
  }, [measure, current]);

  useEffect(() => {
    const h = hero.current;
    if (!h) return;
    const observer = new ResizeObserver(() => measure());
    observer.observe(h);
    void document.fonts?.ready.then(() => measure());
    return () => observer.disconnect();
  }, [measure]);

  // Once the kite is up, hand the final pose back to CSS (identical, so nothing jumps).
  useEffect(() => {
    if (current !== "open" || animations.current.length === 0) return;
    const running = animations.current;
    animations.current = [];
    const id = requestAnimationFrame(() => running.forEach((a) => a.cancel()));
    return () => cancelAnimationFrame(id);
  }, [current]);

  const open = useCallback(() => {
    if (stageRef.current !== "closed") return;
    measure();
    const g = geometry.current;
    const fl = flyer.current;
    const th = thread.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!g || !fl || !th || reduce || typeof fl.animate !== "function") {
      stageRef.current = "open";
      setStage("open");
      return;
    }

    const frames = simulate(g);
    const last = frames.length - 1;
    const duration = (last / 60) * 1000;
    const kiteFrames = frames.map((p, i) => ({ transform: kiteTransform(p), offset: i / last }));
    const threadFrames = frames.map((p, i) => ({ transform: threadTransform(g, p), offset: i / last }));
    const options: KeyframeAnimationOptions = { duration, easing: "linear", fill: "forwards" };
    const a = fl.animate(kiteFrames, options);
    const b = th.animate(threadFrames, options);
    animations.current = [a, b];
    stageRef.current = "flying";
    setStage("flying");
    a.finished
      .then(() => {
        stageRef.current = "open";
        th.style.transform = threadTransform(g, ZERO);
        setStage("open");
      })
      .catch(() => {});
  }, [measure]);

  // A guest who scrolls past the closed hero gets the kite up, never a stuck intro.
  useEffect(() => {
    if (current !== "closed") return;
    const onScroll = () => {
      if (window.scrollY > window.innerHeight * 0.2) open();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [current, open]);

  return (
    <header ref={hero} className="pt-hero" data-pt-stage={current}>
      <noscript>
        <style>{`.pt-hero .pt-flyer{transform:none!important}.pt-hero .pt-open-wrap{display:none!important}`}</style>
      </noscript>
      <div className="pt-distant">{distant}</div>
      <Terraces className="pt-terraces" />
      <svg ref={thread} className="pt-thread" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        {/* Desktop: a natural sag. Phone: bowed by the wind, rising up the right margin clear of the text. */}
        <path className="pt-manja-wide" d="M0 100 Q66 72 100 0" vectorEffect="non-scaling-stroke" />
        <path className="pt-manja-narrow" d="M0 100 Q2 10 100 0" vectorEffect="non-scaling-stroke" />
      </svg>
      <div ref={slot} className="pt-slot">
        <div ref={flyer} className="pt-flyer">
          <div className="pt-sway">{kite}</div>
        </div>
      </div>
      <div ref={parapet} className="pt-parapet">
        <span ref={spool} className="pt-spool">
          <Charkhi className="block h-full w-full" />
        </span>
      </div>

      <div className="pt-hero-body">
        {children}
        {/* The wrapper keeps its height after the button goes, so the hero never reflows mid-flight. */}
        <div className="pt-open-wrap">
          {current === "closed" ? (
            <button
              type="button"
              data-wm-open
              className="pt-open"
              aria-label={openLabel}
              onClick={(event) => {
                const hadFocus = document.activeElement === event.currentTarget;
                open();
                if (hadFocus) document.querySelector<HTMLElement>("[data-pt-title]")?.focus({ preventScroll: true });
              }}
            >
              {openText}
            </button>
          ) : null}
        </div>
      </div>
    </header>
  );
}
