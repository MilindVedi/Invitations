"use client";

import { animate, motion, useMotionValue, useReducedMotion, type Variants } from "motion/react";
import { Fragment, useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { COPY, TIMING, type AanganPalette } from "./config";
import { GarmentArt, PEGS, Peg, ratioOf } from "./garments";
import type { Slot } from "./model";

/**
 * The hero and the template's one moving moment.
 *
 * Closed: two empty ropes across the sky, wooden pegs already clipped on where
 * the clothes will go. On "Open the invitation" (a real <button data-wm-open>)
 * the clothes are pegged up one after another, left to right, top line first —
 * each drops a little onto the rope, the pegs bite, and the cotton sways on a
 * loose spring before it settles. Then the subtitle and the date tag. After
 * that only a faint breeze (CSS), and a garment billows when it is tapped.
 *
 * The stage is published as data-stage on the hero: "closed", "hanging",
 * "open". skipIntro (and pages without a gate) start at "open". A guest who
 * scrolls past the closed hero gets it opened, never a stuck page.
 */

type Stage = "closed" | "hanging" | "open";

interface HeroProps {
  gate: boolean;
  lines: [Slot[], Slot[]];
  colours: AanganPalette;
  displayNames: string;
  invocation?: string;
  invocationLang?: string;
  subtitle?: string;
  dateRange?: string;
  weekday?: string;
  placeLine?: string;
}

const s = (ms: number) => ms / 1000;

/** The garment drops onto the line, then sways around the rope (skewX keeps its top — the pegged edge — in place). */
const drop: Variants = {
  closed: { opacity: 0, y: -30, skewX: 16 },
  open: (delay: number) => ({
    opacity: 1,
    y: 0,
    skewX: 0,
    transition: {
      opacity: { duration: 0.18, delay },
      y: { type: "spring", stiffness: 320, damping: 19, delay },
      skewX: { type: "spring", stiffness: 115, damping: 4.6, delay },
    },
  }),
};

/** The pegs bite as the cloth arrives. */
const bite: Variants = {
  closed: { scaleY: 1, y: 0 },
  open: (delay: number) => ({ scaleY: [1, 0.84, 1], y: [0, 2.5, 0], transition: { duration: 0.3, delay: delay + 0.12, ease: "easeOut" } }),
};

const after: Variants = {
  closed: { opacity: 0, y: 8 },
  open: (delay: number) => ({ opacity: 1, y: 0, transition: { duration: 0.6, delay, ease: [0.23, 1, 0.32, 1] } }),
};

export function Clothesline(props: HeroProps) {
  const { gate, lines, colours, displayNames } = props;
  const [stage, setStage] = useState<Stage>("closed");
  const current: Stage = gate ? stage : "open";
  const stageRef = useRef(current);
  const names = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    stageRef.current = current;
  }, [current]);

  const total = lines[0].length + lines[1].length;
  const open = useCallback(() => {
    if (stageRef.current !== "closed") return;
    stageRef.current = "hanging";
    setStage("hanging");
  }, []);

  useEffect(() => {
    if (stage !== "hanging") return;
    const id = window.setTimeout(() => setStage("open"), TIMING.lead + total * TIMING.step + TIMING.settle);
    return () => window.clearTimeout(id);
  }, [stage, total]);

  useEffect(() => {
    if (!gate) return;
    const onScroll = () => {
      if (stageRef.current === "closed" && window.scrollY > window.innerHeight * 0.2) open();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [gate, open]);

  const animateTo = current === "closed" ? "closed" : "open";
  const initial = gate ? "closed" : false;
  const delayOf = (index: number) => s(TIMING.lead + index * TIMING.step);

  return (
    <header className="cl-hero" data-stage={current}>
      <noscript>
        <style>{`.cl-drop,.cl-after{opacity:1!important;transform:none!important}.cl-open-wrap{display:none!important}`}</style>
      </noscript>
      <span className="cl-sun" aria-hidden="true" />
      {props.invocation ? (
        <p className="cl-invocation" lang={props.invocationLang}>
          {props.invocation}
        </p>
      ) : null}
      <h1 ref={names} className="sr-only" tabIndex={-1}>
        {displayNames}
      </h1>

      {lines.map((line, row) => (
        <Fragment key={row}>
          <div className={`cl-line ${row === 0 ? "cl-line-a" : "cl-line-b"}`}>
            <Rope />
            {line.map((slot, i) => {
              const index = row === 0 ? i : lines[0].length + i;
              return (
                <Hanger key={slot.id} slot={slot} colours={colours} delay={delayOf(index)} initial={initial} animateTo={animateTo} props={props} />
              );
            })}
          </div>
          {row === 0 && props.subtitle ? (
            <motion.p className="cl-after cl-subtitle" variants={after} custom={delayOf(lines[0].length) + 0.1} initial={initial} animate={animateTo}>
              {props.subtitle}
            </motion.p>
          ) : null}
        </Fragment>
      ))}

      {current === "closed" ? (
        <div className="cl-open-wrap">
          <button
            type="button"
            data-wm-open
            className="cl-open"
            onClick={(event) => {
              const hadFocus = document.activeElement === event.currentTarget;
              open();
              if (hadFocus) names.current?.focus({ preventScroll: true });
            }}
          >
            {COPY.open}
          </button>
        </div>
      ) : null}
    </header>
  );
}

function Rope() {
  return (
    <svg className="cl-rope" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M-2 -4 Q50 204 102 -4" fill="none" stroke="var(--cl-rope)" strokeWidth="3.6" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
      <path
        d="M-2 -4 Q50 204 102 -4"
        fill="none"
        stroke="var(--cl-rope-dark)"
        strokeWidth="1.3"
        strokeDasharray="2.2 3"
        vectorEffect="non-scaling-stroke"
        opacity="0.75"
      />
    </svg>
  );
}

function Hanger({
  slot,
  colours,
  delay,
  initial,
  animateTo,
  props,
}: {
  slot: Slot;
  colours: AanganPalette;
  delay: number;
  initial: "closed" | false;
  animateTo: "closed" | "open";
  props: HeroProps;
}) {
  const swing = useMotionValue(0);
  const reduce = useReducedMotion();
  const style = {
    "--xm": slot.x,
    "--xd": slot.xd,
    "--wm": slot.w,
    "--wd": slot.wd,
    "--max": slot.max,
    "--ratio": slot.kind === "tag" ? 0.5 : ratioOf(slot.kind),
    "--bd": `${-((slot.x * 7.3) % 5).toFixed(2)}s`,
  } as CSSProperties;

  // A tap billows the cloth away from the finger; the spring brings it back. Decorative, so skipped for reduced motion.
  const billow = (event: PointerEvent<HTMLDivElement>) => {
    if (reduce) return;
    const box = event.currentTarget.getBoundingClientRect();
    const side = event.clientX < box.left + box.width / 2 ? -1 : 1;
    animate(swing, 0, { type: "spring", velocity: side * 160, stiffness: 140, damping: 5.5 });
  };

  return (
    <div className="cl-item" data-kind={slot.kind} style={style}>
      <motion.div className="cl-drop" variants={drop} custom={delay} initial={initial} animate={animateTo}>
        <motion.div className="cl-flap" style={{ skewX: swing }} onPointerDown={billow}>
          <div className="cl-breeze">
            {slot.kind === "tag" ? (
              <Tag dateRange={props.dateRange} weekday={props.weekday} placeLine={props.placeLine} />
            ) : (
              <>
                <GarmentArt kind={slot.kind} fabric={colours.fabrics[slot.kind]} />
                {slot.print ? <Printed slot={slot} colour={colours.fabrics[slot.kind].text} /> : null}
              </>
            )}
          </div>
        </motion.div>
      </motion.div>
      {PEGS[slot.kind].map((left) => (
        <motion.span key={left} className="cl-peg" style={{ left: `${left}%` }} variants={bite} custom={delay} initial={initial} animate={animateTo}>
          <Peg />
        </motion.span>
      ))}
    </div>
  );
}

function Printed({ slot, colour }: { slot: Slot; colour: string }) {
  if (slot.print === "amp") {
    return (
      <p className="cl-print cl-print-amp" style={{ color: colour }} aria-hidden="true">
        &amp;
      </p>
    );
  }
  const print = slot.print!;
  return (
    <p className="cl-print" style={{ color: colour, "--len": print.len, "--lines": print.lines.length } as CSSProperties} aria-hidden="true">
      {print.lines.map((line, i) => (
        <span key={`${line.text}-${i}`} className="cl-print-line">
          {line.text}
          {line.hyphen ? "-" : ""}
        </span>
      ))}
    </p>
  );
}

function Tag({ dateRange, weekday, placeLine }: { dateRange?: string; weekday?: string; placeLine?: string }) {
  return (
    <div className="cl-tag cl-tag-hero">
      {weekday && dateRange ? <p className="cl-tag-day">{weekday}</p> : null}
      {dateRange ? <p className="cl-display cl-tag-date">{dateRange}</p> : null}
      {placeLine ? <p className="cl-tag-place">{placeLine}</p> : null}
    </div>
  );
}
