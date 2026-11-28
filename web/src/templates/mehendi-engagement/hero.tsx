"use client";

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { COPY, TIMING } from "./config";
import type { P } from "./geometry";
import { Cone, Mandala, VIEWBOX } from "./mandala";
import type { HiddenInitial } from "./model";

/**
 * The palm: the mandala piped by a henna cone, the names, and the hidden
 * initials. Stages (root classes mh-s1…mh-s5, cumulative):
 *
 *   1 inner ring piped → dot ring and centre bloom (photo opens)
 *   2 petal ring piped → curls and the hidden initials bloom
 *   3 the last ring begins → the names surface
 *   4 scallop ring piped → mesh, flames and outer dots bloom
 *   5 the cone lifts away → paste warms to stain; subtitle, date and the hint appear
 *
 * The cone runs on requestAnimationFrame (its tip follows getPointAtLength on
 * each lead path); everything else is CSS keyed off the stage classes.
 * A tap during the drawing finishes it; afterwards a tap finds the initials.
 */

const DONE = 5;

interface HeroProps {
  names: string[];
  title: string;
  subtitle?: string;
  invocation?: string;
  invocationLang?: string;
  cover?: string;
  dateLine?: string;
  placeLine?: string;
  hidden: HiddenInitial[];
  foundLine?: string;
  nameScale: number;
  /** Editor preview: show the finished pattern at once, no cone. */
  skipIntro?: boolean;
}

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

function tween(ms: number, frame: (t: number) => void, alive: () => boolean): Promise<boolean> {
  return new Promise((resolve) => {
    const start = performance.now();
    const tick = (now: number) => {
      if (!alive()) return resolve(false);
      const t = Math.min(1, (now - start) / ms);
      frame(t);
      if (t < 1) requestAnimationFrame(tick);
      else resolve(true);
    };
    requestAnimationFrame(tick);
  });
}

export function MehendiHero(props: HeroProps) {
  const { names, title, subtitle, invocation, invocationLang, cover, dateLine, placeLine, hidden, foundLine, nameScale, skipIntro = false } = props;
  const [drawnStage, setStage] = useState(skipIntro ? DONE : 0);
  // Read once at mount: turning skipIntro off later must not replay the drawing.
  const skipAtMount = useRef(skipIntro);
  const stage = skipIntro ? DONE : drawnStage;
  const [found, setFound] = useState(false);
  const inkRef = useRef<SVGSVGElement>(null);
  const coneRef = useRef<SVGGElement>(null);
  const run = useRef(0);
  const idPrefix = `mh${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  const finish = useCallback(() => {
    run.current += 1; // stops the running sequence
    setStage(DONE);
  }, []);

  useEffect(() => {
    const svg = inkRef.current;
    const cone = coneRef.current;
    if (!svg || !cone) return;
    if (skipAtMount.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Reduced motion: the pattern is already drawn by CSS; only the text fades in.
      const frame = requestAnimationFrame(() => setStage(DONE));
      return () => cancelAnimationFrame(frame);
    }

    const id = ++run.current;
    const alive = () => run.current === id;
    const leads = [0, 1, 2].map((n) => svg.querySelector<SVGPathElement>(`[data-lead="${n}"]`)).filter((el): el is SVGPathElement => Boolean(el));
    for (const el of leads) {
      el.style.strokeDashoffset = "1";
      el.style.opacity = "0";
    }

    let at: P = [0, 0];
    const place = (p: P, lift = 0, wobble = 0) => {
      at = p;
      cone.setAttribute("transform", `translate(${p[0].toFixed(2)} ${(p[1] - lift * 8).toFixed(2)}) rotate(${wobble.toFixed(2)}) scale(${(1 + lift * 0.1).toFixed(3)})`);
    };
    const startOf = (el: SVGPathElement): P => {
      const s = el.getPointAtLength(0);
      return [s.x, s.y];
    };

    void (async () => {
      const first = startOf(leads[0]);
      const from: P = [first[0] + 150, first[1] - 120];
      place(from, 1);
      cone.style.opacity = "1";
      if (!(await tween(TIMING.enter, (t) => place(lerp(from, first, easeOut(t)), 1 - easeOut(t)), alive))) return;

      for (let n = 0; n < leads.length; n++) {
        const el = leads[n];
        const length = el.getTotalLength();
        if (n > 0) {
          const a = at;
          const b = startOf(el);
          if (!(await tween(TIMING.hop, (t) => place(lerp(a, b, easeInOut(t)), Math.sin(Math.PI * t)), alive))) return;
        }
        if (n === 2) setStage(3);
        el.style.opacity = "1";
        const ok = await tween(
          TIMING.strokes[n] ?? 1000,
          (t) => {
            const p = easeInOut(t);
            el.style.strokeDashoffset = String(1 - p);
            const q = el.getPointAtLength(length * p);
            place([q.x, q.y], 0, Math.sin(t * 22) * 2.2);
          },
          alive,
        );
        if (!ok) return;
        setStage((s) => Math.max(s, n === 0 ? 1 : n === 1 ? 2 : 4));
      }

      const a = at;
      const b: P = [a[0] + 170, a[1] - 150];
      cone.style.opacity = "0";
      if (!(await tween(TIMING.exit, (t) => place(lerp(a, b, easeInOut(t)), easeOut(t)), alive))) return;
      setStage(DONE);
    })();

    return () => {
      run.current += 1;
    };
  }, []);

  const drawing = stage < DONE;
  const onMandala = () => (drawing ? finish() : hidden.length ? setFound((v) => !v) : undefined);
  const stageClasses = [1, 2, 3, 4, 5].filter((s) => stage >= s).map((s) => `mh-s${s}`).join(" ");
  const pair = names.length === 2;

  return (
    <section className={`mh-hero ${stageClasses} ${found ? "mh-found" : ""}`} style={{ "--mh-name-k": nameScale } as CSSProperties}>
      <noscript>
        <style>{`.mh-hero .mh-lead{opacity:1!important;stroke-dashoffset:0!important}.mh-hero [class*="mh-b"] .mh-pop,.mh-hero .mh-initials,.mh-hero .mh-turn,.mh-hero .mh-wait{opacity:1!important;transform:none!important;filter:none!important;animation:none!important}.mh-hero .mh-ink{filter:none!important}.mh-hero .mh-photo{clip-path:none!important}.mh-find{display:none!important}`}</style>
      </noscript>

      {invocation ? (
        <p className="mh-invocation" lang={invocationLang}>
          {invocation}
        </p>
      ) : null}

      <div className="mh-palm-art">
        <button
          type="button"
          className="mh-mandala"
          onClick={onMandala}
          aria-label={COPY.mandalaLabel}
          aria-pressed={hidden.length ? found : undefined}
        >
          {cover ? (
            <span className="mh-photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={cover} alt={pair ? `${names[0]} and ${names[1]}` : title} decoding="async" draggable={false} />
            </span>
          ) : null}
          <svg ref={inkRef} className="mh-ink" viewBox={VIEWBOX} aria-hidden="true">
            <Mandala hasPhoto={Boolean(cover)} hidden={hidden} idPrefix={idPrefix} />
          </svg>
          <svg className="mh-cone-layer" viewBox={VIEWBOX} aria-hidden="true">
            <g ref={coneRef} className="mh-cone">
              <Cone />
            </g>
          </svg>
        </button>
      </div>

      <h1 className={`mh-names ${pair ? "mh-names-pair" : ""}`}>
        {pair ? (
          <>
            <span className="mh-name mh-name-a mh-wait">{names[0]}</span>
            <span className="mh-amp mh-wait" aria-hidden="true">
              &amp;
            </span>
            <span className="sr-only"> and </span>
            <span className="mh-name mh-name-b mh-wait">{names[1]}</span>
          </>
        ) : (
          <span className="mh-name mh-wait">{names[0] ?? title}</span>
        )}
      </h1>

      {subtitle ? <p className="mh-subtitle mh-wait mh-late">{subtitle}</p> : null}
      {dateLine ? (
        <p className="mh-dateline mh-wait mh-late">
          <span className="block">{dateLine}</span>
          {placeLine ? <span className="block text-(--mh-ink-soft)">{placeLine}</span> : null}
        </p>
      ) : null}

      {hidden.length ? (
        <div className="mh-find mh-wait mh-late">
          <p aria-live="polite" className="mh-find-line">
            {found && foundLine ? foundLine : pair || hidden.length > 1 ? COPY.findPrompt.pair : COPY.findPrompt.single}
          </p>
          <button type="button" className="mh-btn mh-btn-quiet" aria-pressed={found} onClick={() => (drawing ? finish() : setFound((v) => !v))}>
            {found ? (hidden.length > 1 ? COPY.findHide : COPY.findHideOne) : COPY.findAction}
          </button>
        </div>
      ) : null}
    </section>
  );
}
