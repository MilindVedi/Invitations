"use client";

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { TIMING } from "./config";
import { bandhaniFor, floodPolygon, RESIST, type Dot } from "./pattern";

/**
 * The dye bath: the one piece of the page that moves.
 *
 * The stage is published as data-bd-stage on the root — "closed" (white
 * cloth, every dot still a tied knot, one control in the centre), "dyeing"
 * (the first dye floods out from the centre, the last dye follows behind its
 * wet front; each is a layer revealed by a growing clip-path polygon, so the
 * thousands of dots never move — bandhani.css times it), "open" (final: the
 * clips are removed, nothing animates). skipIntro and pages without a hero
 * start at "open".
 */

type Stage = "closed" | "dyeing" | "open";

const DyeContext = createContext<{ stage: Stage; open: () => void }>({ stage: "open", open: () => {} });

export function Dyeworks({ gate, className, style, children }: { gate: boolean; className: string; style: CSSProperties; children: ReactNode }) {
  const [stage, setStage] = useState<Stage>("closed");
  const current: Stage = gate ? stage : "open";
  const stageRef = useRef(current);
  useEffect(() => {
    stageRef.current = current;
  }, [current]);

  const open = useCallback(() => {
    if (stageRef.current !== "closed") return;
    stageRef.current = "dyeing";
    setStage("dyeing");
  }, []);

  useEffect(() => {
    if (stage !== "dyeing") return;
    const id = window.setTimeout(() => setStage("open"), TIMING.settle);
    return () => window.clearTimeout(id);
  }, [stage]);

  // A guest who scrolls past the closed cloth gets the invitation open, never a stuck page.
  useEffect(() => {
    if (current !== "closed") return;
    const onScroll = () => {
      if (window.scrollY > window.innerHeight * 0.2) open();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [current, open]);

  return (
    <DyeContext.Provider value={{ stage: current, open }}>
      <div className={className} style={style} data-bd-stage={current}>
        <noscript>
          <style>{`[data-bd-stage] .bd-dye{clip-path:none!important}[data-bd-stage] .bd-after{opacity:1!important;transform:none!important}.bd-open-wrap{display:none!important}`}</style>
        </noscript>
        {children}
      </div>
    </DyeContext.Provider>
  );
}

/* ------------------------------------------------------------------ the cloth */

const TIE_1: Dot = { x: 0, y: 0, r: 0, tie: 1 };
const TIE_2: Dot = { x: 0, y: 0, r: 0, tie: 2 };

const fillOf = (paint: string): CSSProperties => ({ fill: paint });

function Dots({ dots, paint }: { dots: Dot[]; paint?: (dot: Dot) => string }) {
  return (
    <>
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={d.r} style={paint ? fillOf(paint(d)) : undefined} />
      ))}
    </>
  );
}

/**
 * The hero's cloth: four stacked layers, each a full-bleed field, a border
 * and the medallion. Undyed (knots) at the bottom, then the first dye, the
 * wet front and the last dye, each clipped to the spreading stain.
 */
export function Cloth({ slug }: { slug: string }) {
  const b = bandhaniFor(slug);
  const id = `bd${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const ref = (name: string) => `url(#${id}-${name})`;

  const style = {
    "--bd-f0": floodPolygon(b.flood, "start"),
    "--bd-f1": floodPolygon(b.flood, "end"),
    "--bd-w0": floodPolygon(b.flood, "start", 1.045),
    "--bd-w1": floodPolygon(b.flood, "end", 1.045),
  } as CSSProperties;

  // What each round of ties looks like in each layer: the knot (undyed), or a pale dot with a speck of the dye that touched its tip.
  const paints = {
    undyed: () => ref("knot"),
    first: () => ref("speck-first"),
    last: (d: Dot) => (d.tie === 1 ? ref("speck-last") : ref("speck-bindi")),
  };
  type Bath = keyof typeof paints;

  const ground: Record<Bath, string> = { undyed: "var(--bd-cloth)", first: "var(--bd-first)", last: "var(--bd-dye)" };

  const tie1 = b.medallion.filter((d) => d.tie === 1);
  const tie2 = b.medallion.filter((d) => d.tie === 2);

  const field = (bath: Bath) => {
    const strip = (transform: string, key: string) => (
      <g key={key} transform={transform}>
        <rect x={-10} y={4} width={4000} height={62} style={fillOf(ground[bath])} />
        <rect x={-10} y={12} width={4000} height={b.border.h} style={fillOf(ref(`border-${bath}`))} />
      </g>
    );
    return (
      <svg className="bd-field" width="100%" height="100%" aria-hidden="true">
        <rect width="100%" height="100%" style={fillOf(ref(`field-${bath}`))} />
        <g className="bd-sides">
          {strip("translate(70 0) rotate(90)", "l")}
          <svg x="100%" overflow="visible">
            {strip("translate(0 0) rotate(90)", "r")}
          </svg>
        </g>
        {strip("translate(0 0)", "t")}
        <svg y="100%" overflow="visible">
          {strip("translate(0 -70)", "b")}
        </svg>
      </svg>
    );
  };

  const medallion = (bath: Bath) => (
    <svg className="bd-med" viewBox="-500 -500 1000 1000" aria-hidden="true">
      {bath !== "undyed" ? <circle r={500} style={fillOf(ground[bath])} /> : null}
      {bath !== "undyed" ? <circle r={RESIST} style={fillOf("var(--bd-cloth)")} /> : null}
      <use href={`#${id}-tie1`} style={fillOf(paints[bath](TIE_1))} />
      {bath !== "first" ? <use href={`#${id}-tie2`} style={fillOf(paints[bath](TIE_2))} /> : null}
    </svg>
  );

  const stop = (offset: string, colour: string) => <stop offset={offset} style={{ stopColor: colour }} />;

  return (
    <div className="bd-cloth" style={style} aria-hidden="true">
      <svg className="bd-defs" width="0" height="0" focusable="false">
        <defs>
          {/* A tied knot on undyed cloth: a puckered bump, lit from the top left. */}
          <radialGradient id={`${id}-knot`} cx="0.42" cy="0.38" r="0.62">
            {stop("0", "#FFFFFF")}
            {stop("0.45", "var(--bd-cloth)")}
            {stop("1", "var(--bd-cloth-shade)")}
          </radialGradient>
          {/* A dot after dyeing: pale, with a speck of colour where the pinched tip met the dye. */}
          <radialGradient id={`${id}-speck-first`}>
            {stop("0", "var(--bd-first)")}
            {stop("0.17", "var(--bd-first)")}
            {stop("0.3", "var(--bd-cloth)")}
          </radialGradient>
          <radialGradient id={`${id}-speck-last`}>
            {stop("0", "var(--bd-dye)")}
            {stop("0.15", "var(--bd-dye)")}
            {stop("0.28", "var(--bd-cloth)")}
          </radialGradient>
          <radialGradient id={`${id}-speck-bindi`}>
            {stop("0", "var(--bd-dye)")}
            {stop("0.12", "var(--bd-dye)")}
            {stop("0.24", "var(--bd-first)")}
          </radialGradient>
          <g id={`${id}-tie1`}>
            <Dots dots={tie1} />
          </g>
          <g id={`${id}-tie2`}>
            <Dots dots={tie2} />
          </g>
          {(Object.keys(paints) as Bath[]).map((bath) => (
            <g key={bath}>
              <pattern id={`${id}-field-${bath}`} width={b.field.size} height={b.field.size} patternUnits="userSpaceOnUse">
                <rect width={b.field.size} height={b.field.size} style={fillOf(ground[bath])} />
                <Dots dots={bath === "first" ? b.field.dots.filter((d) => d.tie === 1) : b.field.dots} paint={paints[bath]} />
              </pattern>
              <pattern id={`${id}-border-${bath}`} width={b.border.w} height={b.border.h} patternUnits="userSpaceOnUse">
                <Dots dots={bath === "first" ? b.border.dots.filter((d) => d.tie === 1) : b.border.dots} paint={paints[bath]} />
              </pattern>
            </g>
          ))}
        </defs>
      </svg>

      <div className="bd-layer bd-undyed">
        {field("undyed")}
        {medallion("undyed")}
      </div>
      <div className="bd-layer bd-dye bd-dye-first">
        {field("first")}
        {medallion("first")}
      </div>
      <div className="bd-layer bd-dye bd-dye-wet">
        <svg className="bd-med" viewBox="-500 -500 1000 1000" aria-hidden="true">
          <circle r={RESIST} style={fillOf("var(--bd-cloth)")} />
        </svg>
      </div>
      <div className="bd-layer bd-dye bd-dye-last">
        {field("last")}
        {medallion("last")}
      </div>
    </div>
  );
}

/** The intro's one control: a drop of dye on the knotted centre. Soaks in on open, then is gone. */
export function OpenButton({ label, text }: { label: string; text: string }) {
  const { stage, open } = useContext(DyeContext);
  if (stage === "open") return null;
  return (
    <div className="bd-open-wrap">
      <button
        type="button"
        data-wm-open
        className="bd-open"
        aria-label={label}
        disabled={stage !== "closed"}
        onClick={(event) => {
          const hadFocus = document.activeElement === event.currentTarget;
          open();
          if (hadFocus) document.querySelector<HTMLElement>("[data-bd-names]")?.focus({ preventScroll: true });
        }}
      >
        <span className="bd-drop" aria-hidden="true" />
        <span className="bd-open-text">{text}</span>
      </button>
    </div>
  );
}
