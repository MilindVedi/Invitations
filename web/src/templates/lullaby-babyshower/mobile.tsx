"use client";

import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, type CSSProperties, type MutableRefObject, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { seeded } from "../kit/random";
import { DROP_SPRING, pendulum } from "./config";
import { CloudArt, ElephantArt, HoopBack, HoopFront, MoonArt, StarArt } from "./felt";

/**
 * The crib mobile. Geometry lives in a 100-unit-wide space (1 unit = 1cqw of
 * the stage), so the same mobile scales from a small phone to a desktop.
 * Each piece hangs from a point on the hoop and swings about it: a pendulum
 * spring whose period grows with the thread's length. Guests can drag or
 * flick any piece; the moon is the button that opens the invitation.
 */

type Kind = "moon" | "star" | "starAlt" | "cloud" | "cloudBack" | "elephant";

interface PieceSpec {
  kind: Kind;
  /** Angle around the hoop ellipse; 90 = nearest the guest. */
  phi: number;
  /** Thread length and piece width, in mobile units. */
  length: number;
  width: number;
  back?: boolean;
  bead?: number;
}

const HOOP = { cx: 50, cy: 18, rx: 42, ry: 6 };

const PIECES: PieceSpec[] = [
  { kind: "cloudBack", phi: 258, length: 18, width: 19, back: true },
  { kind: "star", phi: 222, length: 32, width: 15, back: true, bead: 0.55 },
  { kind: "starAlt", phi: 320, length: 62, width: 13, back: true, bead: 0.4 },
  { kind: "cloud", phi: 30, length: 30, width: 30, bead: 0.5 },
  { kind: "elephant", phi: 141, length: 64, width: 31, bead: 0.62 },
  { kind: "starAlt", phi: 62, length: 86, width: 11, bead: 0.7 },
  { kind: "moon", phi: 90, length: 44, width: 38, bead: 0.45 },
];

const MOON_INDEX = PIECES.findIndex((p) => p.kind === "moon");
/** Nominal px per unit, for pendulum timing (the stage is ~400px wide on a phone). */
const PX = 4;
const DROP_FROM = -900;

const deg = (rad: number) => (rad * 180) / Math.PI;
const anchorOf = (phi: number) => {
  const a = (phi * Math.PI) / 180;
  return { x: HOOP.cx + HOOP.rx * Math.cos(a), y: HOOP.cy + HOOP.ry * Math.sin(a) };
};

type Kick = (velocity: number) => void;

export interface MobileSceneProps {
  /** Hang at rest from the first paint (the editor preview, a returning guest). */
  settled: boolean;
  open: boolean;
  seed: number;
  openLabel: string;
  onMoon: () => void;
  /** Filled in by the scene: jostle every piece (the moon was tapped). */
  jostleRef: MutableRefObject<(() => void) | null>;
}

export function MobileScene({ settled, open, seed, openLabel, onMoon, jostleRef }: MobileSceneProps) {
  const drop = useMotionValue(settled ? 0 : DROP_FROM);
  const tilt = useMotionValue(0);
  const kicks = useRef<(Kick | null)[]>([]);
  const reduce = useReducedMotion();
  const played = useRef(false);

  // Lower the mobile once, on the client. A guest who opened it before (known only after hydration) sees it hanging still.
  useEffect(() => {
    if (played.current) return;
    played.current = true;
    if (settled || open || reduce) {
      drop.jump(0);
      return;
    }
    const rand = seeded(seed);
    const controls = animate(drop, 0, { ...DROP_SPRING, delay: 0.25 });
    const timers = kicks.current.map((kick, i) => window.setTimeout(() => kick?.((rand() > 0.5 ? 1 : -1) * (14 + rand() * 22)), 650 + i * 40));
    return () => {
      // Strict mode runs effects twice in development: let the second run start it again.
      played.current = false;
      controls.stop();
      timers.forEach((t) => window.clearTimeout(t));
    };
    // Runs once: later prop changes must not replay the lowering.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    jostleRef.current = () => {
      if (reduce) return;
      const rand = seeded(seed + 7);
      kicks.current.forEach((kick, i) => kick?.((i % 2 ? 1 : -1) * (18 + rand() * 26)));
      animate(tilt, 0, { type: "spring", stiffness: 30, damping: 2.4, velocity: 14 });
    };
    return () => {
      jostleRef.current = null;
    };
  }, [jostleRef, reduce, seed, tilt]);

  const register = useCallback((index: number, kick: Kick | null) => {
    kicks.current[index] = kick;
  }, []);

  const tug = (from: number, velocity: number) => {
    kicks.current.forEach((kick, i) => {
      if (i === from || !kick) return;
      window.setTimeout(() => kick(velocity * (0.08 + (i % 3) * 0.03)), 70 + Math.abs(i - from) * 45);
    });
  };

  const drift = seeded(seed + 3);
  const pieces = PIECES.map((spec, i) => ({ spec, i, dur: 6.5 + drift() * 3.5, delay: -drift() * 6 }));

  const render = (back: boolean) =>
    pieces
      .filter(({ spec }) => Boolean(spec.back) === back)
      .map(({ spec, i, dur, delay }) => (
        <Piece
          key={i}
          spec={spec}
          index={i}
          register={register}
          tilt={tilt}
          onTug={tug}
          drift={{ "--lb-drift-dur": `${dur.toFixed(2)}s`, "--lb-drift-delay": `${delay.toFixed(2)}s` } as CSSProperties}
          moon={i === MOON_INDEX ? { open, label: openLabel, onClick: onMoon } : undefined}
        />
      ));

  return (
    <div className="lb-mobile-stage">
      <motion.div className="lb-drop" style={{ y: drop }}>
        <motion.div className="lb-hoop" style={{ rotate: tilt }}>
          <svg className="lb-hoop-svg" viewBox="0 0 100 118" aria-hidden="true" focusable="false">
            <g stroke="var(--lb-thread)" strokeWidth="0.32" fill="none">
              <path d="M50 -80L8 18M50 -80L92 18M50 -80L50 12" />
            </g>
            <HoopBack />
          </svg>
          {render(true)}
          <svg className="lb-hoop-svg" viewBox="0 0 100 118" aria-hidden="true" focusable="false">
            <HoopFront />
            <path d="M50 -80L50 24" stroke="var(--lb-thread)" strokeWidth="0.32" />
          </svg>
          {render(false)}
        </motion.div>
      </motion.div>
    </div>
  );
}

interface PieceProps {
  spec: PieceSpec;
  index: number;
  register: (index: number, kick: Kick | null) => void;
  tilt: MotionValue<number>;
  onTug: (index: number, velocity: number) => void;
  drift: CSSProperties;
  moon?: { open: boolean; label: string; onClick: () => void };
}

interface DragState {
  id: number;
  ax: number;
  ay: number;
  p0: number;
  a0: number;
  dist0: number;
  sx: number;
  sy: number;
  moved: number;
  samples: { t: number; a: number }[];
}

function art(kind: Kind): ReactNode {
  switch (kind) {
    case "moon":
      return <MoonArt className="block h-auto w-full" />;
    case "star":
      return <StarArt className="block h-auto w-full" />;
    case "starAlt":
      return <StarArt alt className="block h-auto w-full" />;
    case "cloud":
      return <CloudArt className="block h-auto w-full" />;
    case "cloudBack":
      return <CloudArt back className="block h-auto w-full" />;
    case "elephant":
      return <ElephantArt className="block h-auto w-full" />;
  }
}

function Piece({ spec, index, register, tilt, onTug, drift, moon }: PieceProps) {
  const angle = useMotionValue(0);
  const stretch = useMotionValue(0);
  const length = useRef(spec.length * PX);
  const threadScale = useTransform(stretch, (s) => 1 + s / Math.max(length.current, 1));
  const anchorRef = useRef<HTMLDivElement>(null);
  const threadRef = useRef<HTMLDivElement>(null);
  const drag = useRef<DragState | null>(null);
  const suppressClick = useRef(false);
  const reduce = useReducedMotion();
  const spring = useMemo(() => pendulum(spec.length * PX), [spec.length]);

  useEffect(() => {
    register(index, (velocity) => {
      if (drag.current) return;
      animate(angle, 0, { ...spring, velocity: angle.getVelocity() + velocity });
    });
    return () => register(index, null);
  }, [angle, index, register, spring]);

  const { x, y } = anchorOf(spec.phi);

  const onPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (reduce || drag.current) return; // one finger at a time
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const anchor = anchorRef.current?.getBoundingClientRect();
    if (!anchor) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    angle.stop();
    stretch.stop();
    length.current = threadRef.current?.offsetHeight || length.current;
    const dx = event.clientX - anchor.left;
    const dy = event.clientY - anchor.top;
    drag.current = {
      id: event.pointerId,
      ax: anchor.left,
      ay: anchor.top,
      p0: deg(Math.atan2(-dx, dy)),
      a0: angle.get(),
      dist0: Math.hypot(dx, dy),
      sx: event.clientX,
      sy: event.clientY,
      moved: 0,
      samples: [{ t: performance.now(), a: angle.get() }],
    };
    suppressClick.current = false;
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d || d.id !== event.pointerId) return;
    const dx = event.clientX - d.ax;
    const dy = event.clientY - d.ay;
    let delta = deg(Math.atan2(-dx, dy)) - d.p0;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    const raw = d.a0 + delta;
    const limit = 48;
    const soft = Math.abs(raw) > limit ? Math.sign(raw) * Math.min(limit + (Math.abs(raw) - limit) * 0.3, 72) : raw;
    angle.set(soft);
    stretch.set(Math.max(-8, Math.min(18, (Math.hypot(dx, dy) - d.dist0) * 0.35)));
    tilt.set(soft * -0.035);
    d.moved = Math.max(d.moved, Math.hypot(event.clientX - d.sx, event.clientY - d.sy));
    const now = performance.now();
    d.samples.push({ t: now, a: soft });
    while (d.samples.length > 2 && now - d.samples[0].t > 100) d.samples.shift();
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d || d.id !== event.pointerId) return;
    drag.current = null;
    const first = d.samples[0];
    const last = d.samples[d.samples.length - 1];
    const dt = (last.t - first.t) / 1000;
    let velocity = dt > 0.008 ? (last.a - first.a) / dt : 0;
    velocity = Math.max(-700, Math.min(700, velocity));
    if (d.moved < 6) {
      // A tap: a small nudge away from the finger. On the moon, the tap is the button press instead.
      if (!moon) velocity = (event.clientX > d.ax ? 1 : -1) * 90;
    } else {
      suppressClick.current = true;
    }
    animate(angle, 0, { ...spring, velocity });
    animate(stretch, 0, { type: "spring", stiffness: 320, damping: 9 });
    animate(tilt, 0, { type: "spring", stiffness: 30, damping: 2.4, velocity: velocity * -0.03 });
    if (Math.abs(velocity) > 40) onTug(index, velocity);
  };

  const handlers = {
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel: onPointerUp,
  };

  const bodyStyle = { left: `${-spec.width / 2}cqw`, top: `${spec.length}cqw`, width: `${spec.width}cqw`, y: stretch };

  return (
    <div className={`lb-anchor ${spec.back ? "lb-back" : ""}`} style={{ left: `${x}cqw`, top: `${y}cqw` }} ref={anchorRef}>
      <motion.div className="lb-swing" style={{ rotate: angle }}>
        <div className="lb-drift" style={drift}>
          <motion.div
            ref={threadRef}
            className="lb-thread"
            style={{ height: `${spec.length}cqw`, scaleY: threadScale, ...(spec.bead ? ({ "--lb-bead": `${spec.bead * 100}%` } as CSSProperties) : {}) }}
            data-bead={spec.bead ? "" : undefined}
          />
          {moon ? (
            <motion.button
              type="button"
              className={`lb-body lb-piece lb-moon`}
              style={bodyStyle}
              data-wm-open
              aria-label={moon.label}
              aria-hidden={moon.open || undefined}
              tabIndex={moon.open ? -1 : 0}
              onClick={(event) => {
                if (suppressClick.current) {
                  suppressClick.current = false;
                  event.preventDefault();
                  return;
                }
                moon.onClick();
              }}
              {...handlers}
            >
              <span className="lb-moon-glow" aria-hidden="true" />
              {art(spec.kind)}
            </motion.button>
          ) : (
            <motion.div className={`lb-body lb-piece lb-${spec.kind}`} style={bodyStyle} aria-hidden="true" {...handlers}>
              {art(spec.kind)}
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
