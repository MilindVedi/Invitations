"use client";

import { animate, type AnimationPlaybackControls } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { COPY, EASE_POUR, TIMING } from "./config";
import { GATEWAY, GATEWAY_VIEWBOX, GATEWAY_WINDOW } from "./kolam";

/**
 * The one bold thing: the pulli are placed, then one continuous line of rice
 * flour pours around every dot of the gateway; when the loop closes the flour
 * settles and the window blooms with the photograph, then the names arrive.
 *
 * The stage is published as data-kl-stage on the section; kolam.css keys the
 * dots, the window and the names off it. Server markup is "idle" (all hidden,
 * with a CSS fallback that reveals everything if scripts never run) — or
 * "closed" straight away when skipIntro is set (the editor's live preview).
 */

/** "open" is the final state rendered without any animation (skipIntro). */
type Stage = "idle" | "drawing" | "closed" | "open";

const START = (() => {
  const m = /^M([\d.-]+) ([\d.-]+)/.exec(GATEWAY.d);
  return m ? { x: Number(m[1]), y: Number(m[2]) } : { x: 0, y: 0 };
})();

const pct = (v: number, of: number) => `${((v / of) * 100).toFixed(3)}%`;
const WINDOW_STYLE: CSSProperties = {
  left: pct(GATEWAY_WINDOW.x - GATEWAY_VIEWBOX.x, GATEWAY_VIEWBOX.w),
  top: pct(GATEWAY_WINDOW.y - GATEWAY_VIEWBOX.y, GATEWAY_VIEWBOX.h),
  width: pct(GATEWAY_WINDOW.w, GATEWAY_VIEWBOX.w),
  height: pct(GATEWAY_WINDOW.h, GATEWAY_VIEWBOX.h),
};

export function KolamHero({
  invocation,
  windowContent,
  children,
  skipIntro = false,
}: {
  invocation?: ReactNode;
  windowContent: ReactNode;
  children: ReactNode;
  skipIntro?: boolean;
}) {
  const [stage, setStage] = useState<Stage>("idle");
  const current: Stage = skipIntro ? "open" : stage;
  const dust = useRef<SVGPathElement>(null);
  const core = useRef<SVGPathElement>(null);
  const head = useRef<SVGCircleElement>(null);
  const group = useRef<SVGGElement>(null);
  const controls = useRef<AnimationPlaybackControls | null>(null);

  useEffect(() => {
    if (skipIntro) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frame = requestAnimationFrame(() => setStage(reduce ? "closed" : "drawing"));
    if (reduce) return () => cancelAnimationFrame(frame);

    const path = core.current;
    const lines = [dust.current, core.current];
    const total = path?.getTotalLength() ?? 0;
    // Dashes in real units (pathLength-scaled dashes are not exact in every browser).
    const dash = (offset: number | null) =>
      lines.forEach((line) => {
        if (!line) return;
        line.style.strokeDasharray = offset === null ? "none" : `${total} ${total}`;
        line.style.strokeDashoffset = offset === null ? "0" : String(offset);
      });
    dash(total);
    controls.current = animate(0, 1, {
      delay: TIMING.lineAt,
      duration: TIMING.lineFor,
      ease: EASE_POUR,
      onUpdate: (v) => {
        if (group.current) group.current.style.opacity = "1";
        dash(total * (1 - v));
        if (path && head.current) {
          const p = path.getPointAtLength(v * total);
          head.current.setAttribute("cx", p.x.toFixed(2));
          head.current.setAttribute("cy", p.y.toFixed(2));
        }
      },
      onComplete: () => {
        dash(null);
        setStage("closed");
      },
    });
    return () => {
      cancelAnimationFrame(frame);
      controls.current?.stop();
    };
  }, [skipIntro]);

  const finish = () => {
    if (controls.current) controls.current.complete();
    else setStage("closed");
  };

  return (
    <section className="kl-threshold" data-kl-stage={current}>
      <noscript>
        <style>{`[data-kl-stage] .kl-dot,[data-kl-stage] .kl-after,[data-kl-stage] .kl-early,[data-kl-stage] .kl-window,[data-kl-stage] .kl-window img{opacity:1!important;transform:none!important;filter:none!important;clip-path:none!important;animation:none!important}[data-kl-stage] .kl-line{opacity:1!important}`}</style>
      </noscript>
      <div className="kl-threshold-glow" aria-hidden="true" />
      <div className="kl-hero-grid">
        {invocation ? <div className="kl-hero-invocation kl-early">{invocation}</div> : null}
        <div className="kl-gateway">
          <div className="kl-window" style={WINDOW_STYLE}>
            {windowContent}
          </div>
          <svg
            className="kl-kolam"
            viewBox={`${GATEWAY_VIEWBOX.x} ${GATEWAY_VIEWBOX.y} ${GATEWAY_VIEWBOX.w} ${GATEWAY_VIEWBOX.h}`}
            aria-hidden="true"
            focusable="false"
          >
            <g className="kl-dots">
              {GATEWAY.dots.map(([x, y], i) => (
                <circle key={`${x},${y}`} className="kl-dot" cx={x} cy={y} r="0.2" style={{ "--i": i } as CSSProperties} />
              ))}
            </g>
            <g ref={group} className="kl-line">
              <path ref={dust} className="kl-line-dust" d={GATEWAY.d} />
              <path ref={core} className="kl-line-core" d={GATEWAY.d} />
            </g>
            <circle ref={head} className="kl-head" cx={START.x} cy={START.y} r="0.42" />
          </svg>
          {current === "drawing" ? (
            <button type="button" data-wm-open className="kl-skip" onClick={finish} aria-label={COPY.skipLabel} />
          ) : null}
        </div>
        <div className="kl-hero-words">{children}</div>
      </div>
    </section>
  );
}
