"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { COPY, TIMING } from "./config";
import { Konia } from "./ornaments";

/**
 * The one bold thing: the brocade weaves itself. Gold warp threads drop onto
 * the loom, then the weft beats in pick by pick from the bottom — the fell
 * line (a bright zari thread) climbing the field — and the butis, the pallu
 * border and the konia resolve out of the weave beneath it. The names follow,
 * woven in zari (banarasi.css).
 *
 * The whole sequence is CSS animation, so it starts with the first paint and
 * needs no script. The stage is published as data-bn-stage: "weaving" while it
 * plays (with a full-hero skip button), "woven" once it has settled, and
 * "still" — the final state with no animation at all — after a skip or when
 * skipIntro is set (the editor's live preview).
 */

type Stage = "weaving" | "woven" | "still";

const ms = (n: number) => `${n}ms`;
const LOOM_TIMING = {
  "--bn-warp-for": ms(TIMING.warpFor),
  "--bn-weave-at": ms(TIMING.weaveAt),
  "--bn-weave-for": ms(TIMING.weaveFor),
} as CSSProperties;

export function Loom({ children, skipIntro = false }: { children: ReactNode; skipIntro?: boolean }) {
  const [stage, setStage] = useState<Stage>("weaving");
  const current: Stage = skipIntro ? "still" : stage;

  useEffect(() => {
    if (skipIntro) return;
    const id = window.setTimeout(() => setStage((s) => (s === "weaving" ? "woven" : s)), TIMING.done);
    return () => window.clearTimeout(id);
  }, [skipIntro]);

  return (
    <section className="bn-loom" data-bn-stage={current} style={LOOM_TIMING}>
      <div className="bn-field" aria-hidden="true">
        <div className="bn-cloth">
          <div className="bn-butis" />
          <div className="bn-pallu bn-pallu-top" />
          <div className="bn-pallu bn-pallu-bottom" />
          <Konia corner="tl" backing className="bn-konia bn-konia-tl" />
          <Konia corner="tr" backing className="bn-konia bn-konia-tr" />
          <Konia corner="bl" backing className="bn-konia bn-konia-bl" />
          <Konia corner="br" backing className="bn-konia bn-konia-br" />
        </div>
        <div className="bn-warp" />
        <div className="bn-fell" />
        <div className="bn-picks" />
      </div>
      <div className="bn-hero-words">{children}</div>
      {current === "weaving" ? (
        <button type="button" data-wm-open className="bn-skip" onClick={() => setStage("still")} aria-label={COPY.skipLabel} />
      ) : null}
    </section>
  );
}
