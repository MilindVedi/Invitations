"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { COPY, TIMING, type PlateKind } from "./config";
import { Brush, Flourish, Kalash, Screw } from "./ornaments";

/**
 * The gate pillar and its nameplate — the one piece of the page that moves.
 *
 * Stages, published as data-nm-stage on the hero:
 *  - "closed": the plate is blank but for the signwriter's chalk guide of
 *    the name; one control, "Open the invitation" (data-wm-open).
 *  - "painting": the brush paints each letter over the chalk, then the
 *    flourish, the kalash, the owner line and the address. On open this
 *    measures every stroke and gives it a delay and duration (--d, --dur) so
 *    the reveal follows the brush exactly; the brush itself is one WAAPI
 *    animation through the same timeline.
 *  - "open": final, nothing animating. skipIntro and pages without a hero
 *    start here.
 */

type Stage = "closed" | "painting" | "open";
type Kind = "letter" | "line" | "motif";

export interface PlateProps {
  gate: boolean;
  plateKind: PlateKind;
  plateName: string;
  plateWords: string[][];
  nameLang?: string;
  longestWord: number;
  totalChars: number;
  owner?: string;
  ownerLang?: string;
  plateAddress?: string;
  invocation?: string;
  invocationLang?: string;
  subtitle?: string;
  dateRange?: string;
  placeLine?: string;
}

interface Frame {
  t: number;
  x: number;
  y: number;
  r: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function Plate(props: PlateProps) {
  const { gate } = props;
  const [stage, setStage] = useState<Stage>("closed");
  const current: Stage = gate ? stage : "open";
  const stageRef = useRef<Stage>(current);
  const plateRef = useRef<HTMLDivElement>(null);
  const brushRef = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const anims = useRef<Animation[]>([]);

  useEffect(() => {
    stageRef.current = current;
  }, [current]);

  const finish = useCallback(() => {
    window.clearTimeout(timer.current);
    anims.current.forEach((a) => a.cancel());
    anims.current = [];
    stageRef.current = "open";
    setStage("open");
  }, []);

  const open = useCallback(() => {
    if (stageRef.current !== "closed") return;
    const plate = plateRef.current;
    const brush = brushRef.current;
    if (!plate || !brush || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }

    const box = plate.getBoundingClientRect();
    const strokes = Array.from(plate.querySelectorAll<HTMLElement>("[data-nm-kind]"))
      .map((el, i) => ({ el, i, order: Number(el.dataset.nmOrder ?? 0), kind: el.dataset.nmKind as Kind, word: el.dataset.nmWord }))
      .sort((a, b) => a.order - b.order || a.i - b.i)
      .map((s) => {
        const r = s.el.getBoundingClientRect();
        return { ...s, x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height };
      });

    // The name: each letter at the brush's speed, scaled so a long name still finishes in time.
    const letters = strokes.filter((s) => s.kind === "letter");
    const natural = letters.map((s, i) => {
      const dur = clamp(s.w / TIMING.letterSpeed, TIMING.letterMin, TIMING.letterMax);
      const next = letters[i + 1];
      const lift = !next ? 0 : next.word === s.word ? TIMING.liftLetter : TIMING.liftWord;
      return { dur, lift };
    });
    const nameTime = natural.reduce((n, l) => n + l.dur + l.lift, 0);
    const scale = Math.min(1, TIMING.nameMax / Math.max(1, nameTime));

    const frames: Frame[] = [{ t: 0, x: box.width + 60, y: box.height + 90, r: -40 }];
    let t: number = TIMING.lead;
    let li = 0;
    let prevKind: Kind | null = null;

    for (const s of strokes) {
      if (prevKind && (s.kind !== "letter" || prevKind !== "letter")) {
        // Moving to a new element: lift the brush on the way.
        const last = frames[frames.length - 1];
        frames.push({ t: t + TIMING.between * 0.5, x: (last.x + s.x) / 2, y: Math.min(last.y, s.y) - 18, r: -38 });
        t += TIMING.between;
      }
      let dur: number;
      if (s.kind === "letter") {
        const n = natural[li++];
        dur = n.dur * scale;
        const top = s.y + s.h * 0.24;
        const bottom = s.y + s.h * 0.78;
        frames.push({ t, x: s.x + s.w * 0.08, y: bottom, r: -52 });
        frames.push({ t: t + dur * 0.5, x: s.x + s.w * 0.5, y: top, r: -58 });
        frames.push({ t: t + dur, x: s.x + s.w * 0.94, y: bottom - s.h * 0.08, r: -50 });
        s.el.style.setProperty("--d", `${Math.round(t)}ms`);
        s.el.style.setProperty("--dur", `${Math.round(dur)}ms`);
        if (n.lift) {
          const lift = n.lift * scale;
          frames.push({ t: t + dur + lift * 0.5, x: s.x + s.w + 2, y: top - s.h * 0.12, r: -44 });
          t += dur + lift;
        } else {
          t += dur;
        }
      } else if (s.kind === "line") {
        dur = clamp(s.w / TIMING.lineSpeed, TIMING.lineMin, TIMING.lineMax);
        const y = s.y + s.h * 0.6;
        frames.push({ t, x: s.x, y, r: -50 });
        frames.push({ t: t + dur, x: s.x + s.w, y, r: -54 });
        s.el.style.setProperty("--d", `${Math.round(t)}ms`);
        s.el.style.setProperty("--dur", `${Math.round(dur)}ms`);
        t += dur;
      } else {
        dur = TIMING.motif;
        const cx = s.x + s.w / 2;
        frames.push({ t, x: cx - s.w * 0.2, y: s.y + s.h, r: -48 });
        frames.push({ t: t + dur * 0.5, x: cx + s.w * 0.2, y: s.y + s.h * 0.5, r: -56 });
        frames.push({ t: t + dur, x: cx, y: s.y, r: -50 });
        s.el.style.setProperty("--d", `${Math.round(t)}ms`);
        s.el.style.setProperty("--dur", `${Math.round(dur)}ms`);
        t += dur;
      }
      prevKind = s.kind;
    }
    const total = t + TIMING.tail;
    frames.push({ t: total, x: box.width + 80, y: box.height + 110, r: -36 });

    let prev = 0;
    const keyframes = frames.map((f) => {
      prev = Math.max(prev, Math.min(1, f.t / total));
      return { offset: prev, transform: `translate(${f.x.toFixed(1)}px, ${f.y.toFixed(1)}px) rotate(${f.r}deg)` };
    });
    const inner = brush.firstElementChild as HTMLElement | null;
    anims.current = [brush.animate(keyframes, { duration: total, fill: "both", easing: "linear" })];
    if (inner) {
      anims.current.push(
        inner.animate(
          [
            { offset: 0, opacity: 0 },
            { offset: (TIMING.lead * 0.5) / total, opacity: 1 },
            { offset: (total - TIMING.tail * 0.4) / total, opacity: 1 },
            { offset: 1, opacity: 0 },
          ],
          { duration: total, fill: "both" },
        ),
      );
    }

    stageRef.current = "painting";
    setStage("painting");
    timer.current = window.setTimeout(finish, total);
  }, [finish]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // A guest who scrolls on past the closed gate gets the finished plate, never a blank one.
  useEffect(() => {
    if (current !== "closed") return;
    const onScroll = () => {
      if (stageRef.current === "closed" && window.scrollY > window.innerHeight * 0.25) finish();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [current, finish]);

  const nameStyle = { "--len": props.longestWord, "--chars": props.totalChars } as CSSProperties;

  return (
    <header className="nm-hero" data-nm-stage={current} onClick={current === "painting" ? finish : undefined}>
      <noscript>
        <style>{`[data-nm-stage] .nm-stroke{clip-path:none!important;animation:none!important}[data-nm-stage] .nm-after{opacity:1!important;transform:none!important}[data-nm-stage] .nm-l::before,[data-nm-stage] .nm-name::after{opacity:0!important}.nm-open{display:none!important}`}</style>
      </noscript>
      <div className="nm-pillar">
        {props.invocation ? (
          <p className="nm-invocation" lang={props.invocationLang}>
            {props.invocation}
          </p>
        ) : null}

        <div ref={plateRef} className={`nm-plate nm-plate-${props.plateKind}`}>
          <Screw className="nm-screw-tl" />
          <Screw className="nm-screw-tr" />
          <Screw className="nm-screw-bl" />
          <Screw className="nm-screw-br" />
          <div className="nm-face">
            <span className="nm-stroke nm-kalash" data-nm-kind="motif" data-nm-order="2">
              <Kalash />
            </span>
            <h1 className="nm-name" style={nameStyle} lang={props.nameLang} tabIndex={-1} data-nm-name>
              <span className="sr-only">{props.plateName}</span>
              <span aria-hidden="true">
                {props.plateWords.map((word, w) => (
                  <span key={w}>
                    {w > 0 ? " " : null}
                    <span className="nm-word">
                      {word.map((ch, i) => (
                        <span key={i} className="nm-l" data-ch={ch}>
                          <span className="nm-stroke nm-paint" data-nm-kind="letter" data-nm-order="0" data-nm-word={w}>
                            {ch}
                          </span>
                        </span>
                      ))}
                    </span>
                  </span>
                ))}
              </span>
            </h1>
            <span className="nm-stroke nm-flourish" data-nm-kind="line" data-nm-order="1">
              <Flourish />
            </span>
            {props.owner ? (
              <p className="nm-owner" lang={props.ownerLang}>
                <span className="nm-stroke" data-nm-kind="line" data-nm-order="3">
                  {props.owner}
                </span>
              </p>
            ) : null}
            {props.plateAddress ? (
              <p className="nm-address">
                <span className="nm-stroke" data-nm-kind="line" data-nm-order="4">
                  {props.plateAddress}
                </span>
              </p>
            ) : null}
          </div>
          <div ref={brushRef} className="nm-brush" aria-hidden="true">
            <div className="nm-brush-inner">
              <Brush />
            </div>
          </div>
        </div>

        {props.subtitle || props.dateRange || props.placeLine ? (
          <div className="nm-after">
            {props.subtitle ? <p className="nm-subtitle">{props.subtitle}</p> : null}
            {props.dateRange ? <p className="nm-hero-date">{props.dateRange}</p> : null}
            {props.placeLine ? <p className="nm-hero-place">{props.placeLine}</p> : null}
          </div>
        ) : null}

        {current === "closed" ? (
          <div className="nm-open-wrap">
            <button
              type="button"
              data-wm-open
              className="nm-open"
              onClick={(event) => {
                const hadFocus = document.activeElement === event.currentTarget;
                open();
                if (hadFocus) document.querySelector<HTMLElement>("[data-nm-name]")?.focus({ preventScroll: true });
              }}
            >
              {COPY.open}
            </button>
          </div>
        ) : null}
      </div>
    </header>
  );
}
