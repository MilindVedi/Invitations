"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { hashString, seeded } from "../kit/random";
import { COPY, SCRATCH, type FoilSpec } from "./config";
import { displayFont, textFont } from "./fonts";

/**
 * The foil — the one thing on the page that moves.
 *
 * Server render and hydration: the prize sits under a CSS foil (same metal,
 * same print), so the card arrives intact and nothing differs between server
 * and browser. In an effect the foil is redrawn on a canvas with real texture
 * (sheen, brushing, grain, printed stars) and the CSS layer steps aside
 * (data-ready, set on the DOM — no re-render).
 *
 * Scratching erases the canvas with a ragged brush (destination-out). Once
 * about 45% is gone, or when the guest presses Reveal, what is left of the foil
 * is cut into irregular shards — small canvases holding their piece of the
 * foil — that peel off and fall (scratch.css). Then the canvas is removed.
 *
 * skipIntro starts revealed. Reduced motion: the shards fade instead of falling
 * (CSS only; the markup is the same).
 */

type Phase = "intact" | "flaking" | "revealed";

interface Shard {
  key: string;
  x: number;
  y: number;
  w: number;
  h: number;
  clip: string;
  style: CSSProperties;
}

interface Point {
  x: number;
  y: number;
}

export function ScratchCard({
  skip,
  foil,
  seed,
  children,
}: {
  skip: boolean;
  foil: FoilSpec;
  seed: string;
  children: ReactNode;
}) {
  const [phase, setPhase] = useState<Phase>("intact");
  const [shards, setShards] = useState<Shard[]>([]);
  const revealed = skip || phase === "revealed";

  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const state = useRef({ drawn: false, touched: false, pointer: null as number | null, last: null as Point | null, radius: 18, sampledAt: 0, done: false, dpr: 1, focusAfter: false });

  /* ------------------------------------------------------------ drawing */

  const draw = useCallback(() => {
    const el = canvas.current;
    const box = wrap.current;
    const s = state.current;
    if (!el || !box || s.touched || s.done) return;
    const { width, height } = box.getBoundingClientRect();
    if (width < 10 || height < 10) return;
    s.dpr = Math.min(2, window.devicePixelRatio || 1);
    drawFoil(el, width, height, s.dpr, foil, seed);
    s.drawn = true;
    box.dataset.ready = "true";
  }, [foil, seed]);

  useEffect(() => {
    if (revealed) return;
    const box = wrap.current;
    if (!box) return;
    draw();
    // The fonts arrive a moment later; reprint while nobody has scratched yet.
    void document.fonts?.ready.then(() => draw());
    // The live preview re-renders on every keystroke and the prize can change height.
    let w = 0;
    let h = 0;
    const observer = new ResizeObserver(([entry]) => {
      const r = entry.contentRect;
      if (Math.abs(r.width - w) < 1 && Math.abs(r.height - h) < 1) return;
      w = r.width;
      h = r.height;
      draw();
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, [draw, revealed]);

  /* ------------------------------------------------------------ the reveal */

  const flake = useCallback(() => {
    const s = state.current;
    if (s.done) return;
    s.done = true;
    s.focusAfter = document.activeElement === button.current;
    const box = wrap.current;
    if (!s.drawn || !box) {
      setPhase("revealed");
      return;
    }
    const { width, height } = box.getBoundingClientRect();
    setShards(cutShards(width, height));
    setPhase("flaking");
  }, []);

  useEffect(() => {
    if (phase !== "flaking") return;
    const id = window.setTimeout(() => {
      setPhase("revealed");
      setShards([]);
    }, SCRATCH.flakeTotal);
    return () => window.clearTimeout(id);
  }, [phase]);

  useEffect(() => {
    if (phase === "revealed" && state.current.focusAfter) {
      state.current.focusAfter = false;
      panel.current?.focus({ preventScroll: true });
    }
  }, [phase]);

  /** A shard canvas copies its piece of the foil the moment it mounts — before the first paint. */
  const paintShard = useCallback((el: HTMLCanvasElement | null, shard: Shard) => {
    const src = canvas.current;
    if (!el || !src || el.dataset.painted) return;
    const dpr = state.current.dpr;
    el.width = Math.max(1, Math.round(shard.w * dpr));
    el.height = Math.max(1, Math.round(shard.h * dpr));
    el.getContext("2d")?.drawImage(src, shard.x * dpr, shard.y * dpr, shard.w * dpr, shard.h * dpr, 0, 0, el.width, el.height);
    el.dataset.painted = "true";
  }, []);

  /* ------------------------------------------------------------ scratching */

  const pointAt = (event: ReactPointerEvent<HTMLCanvasElement>): Point => {
    const r = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - r.left, y: event.clientY - r.top };
  };

  const scratch = (from: Point, to: Point) => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const s = state.current;
    // The canvas may have been stretched by a resize after scratching began.
    const sx = el.width / s.dpr / el.getBoundingClientRect().width || 1;
    ctx.save();
    ctx.setTransform(s.dpr * sx, 0, 0, s.dpr * sx, 0, 0);
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "#000";
    const dist = Math.hypot(to.x - from.x, to.y - from.y);
    const steps = Math.max(1, Math.ceil(dist / 3));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = from.x + (to.x - from.x) * t;
      const y = from.y + (to.y - from.y) * t;
      const r = s.radius * (0.82 + Math.random() * 0.26);
      ctx.beginPath();
      ctx.arc(x + (Math.random() - 0.5) * 3, y + (Math.random() - 0.5) * 3, r, 0, Math.PI * 2);
      ctx.fill();
      // Foil tears, it doesn't cut: chip the rim.
      for (let k = 0; k < 2; k++) {
        const a = Math.random() * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, 1 + Math.random() * 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  };

  const sample = () => {
    const el = canvas.current;
    const ctx = el?.getContext("2d", { willReadFrequently: true });
    if (!el || !ctx) return;
    const data = ctx.getImageData(0, 0, el.width, el.height).data;
    let clear = 0;
    let total = 0;
    // Every 29th pixel — prime, so the sample doesn't line up with the brush.
    for (let i = 3; i < data.length; i += 4 * 29) {
      total++;
      if (data[i] < 128) clear++;
    }
    if (total && clear / total >= SCRATCH.threshold) flake();
  };

  const onDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const s = state.current;
    if (s.done || !s.drawn || s.pointer !== null) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    s.pointer = event.pointerId;
    s.touched = true;
    s.radius = event.pointerType === "touch" ? SCRATCH.brushTouch : SCRATCH.brushMouse;
    const p = pointAt(event);
    s.last = p;
    scratch(p, p);
  };

  const onMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const s = state.current;
    if (s.pointer !== event.pointerId || s.done || !s.last) return;
    const p = pointAt(event);
    scratch(s.last, p);
    s.last = p;
    const now = performance.now();
    if (now - s.sampledAt > 140) {
      s.sampledAt = now;
      sample();
    }
  };

  const onUp = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const s = state.current;
    if (s.pointer !== event.pointerId) return;
    s.pointer = null;
    s.last = null;
    if (!s.done) sample();
  };

  return (
    <div className="sc-scratch" data-phase={revealed ? "revealed" : phase}>
      <div ref={panel} className="sc-panel" tabIndex={-1}>
        {children}
        {revealed ? (
          <span className="sc-stamp sc-stamp-win" aria-hidden="true">
            {COPY.winner}
          </span>
        ) : null}
        {!revealed ? (
          <div ref={wrap} className="sc-foil-wrap">
            <div className="sc-foil" aria-hidden="true">
              <span className="sc-foil-label">{COPY.foilLabel}</span>
              <span className="sc-foil-sub">{COPY.foilSub}</span>
            </div>
            <canvas
              ref={canvas}
              className="sc-canvas"
              aria-hidden="true"
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              onLostPointerCapture={onUp}
            />
            {shards.map((shard) => (
              <canvas
                key={shard.key}
                ref={(el) => paintShard(el, shard)}
                className="sc-shard"
                aria-hidden="true"
                style={{ left: shard.x, top: shard.y, width: shard.w, height: shard.h, clipPath: shard.clip, ...shard.style }}
              />
            ))}
          </div>
        ) : null}
      </div>

      {!revealed ? (
        <div className="sc-reveal-row">
          <p className="sc-hint">{COPY.hintScratch}</p>
          <button ref={button} type="button" data-wm-open className="sc-btn sc-btn-foil" onClick={flake} aria-label={COPY.revealLabel} disabled={phase !== "intact"}>
            {COPY.reveal}
          </button>
        </div>
      ) : null}
      <noscript>
        <style>{`.sc-foil-wrap,.sc-reveal-row{display:none!important}`}</style>
      </noscript>
    </div>
  );
}

/* ------------------------------------------------------------------ foil */

function family(font: { style: { fontFamily: string } }) {
  return font.style.fontFamily;
}

function star(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
}

/** Real foil: a metal sheen, rolled-on brushing, grain, a printed star field and the instruction, embossed. */
function drawFoil(el: HTMLCanvasElement, w: number, h: number, dpr: number, foil: FoilSpec, seed: string) {
  el.width = Math.round(w * dpr);
  el.height = Math.round(h * dpr);
  const ctx = el.getContext("2d");
  if (!ctx) return;
  const rand = seeded(hashString(seed));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;

  const metal = ctx.createLinearGradient(0, 0, w, h * 0.8);
  foil.stops.forEach((c, i) => metal.addColorStop(i / (foil.stops.length - 1), c));
  ctx.fillStyle = metal;
  ctx.fillRect(0, 0, w, h);

  if (foil.rainbow) {
    const bow = ctx.createLinearGradient(0, h, w, 0);
    foil.rainbow.forEach((c, i) => bow.addColorStop(i / (foil.rainbow!.length - 1), c));
    ctx.globalCompositeOperation = "multiply";
    ctx.globalAlpha = 0.42;
    ctx.fillStyle = bow;
    ctx.fillRect(0, 0, w, h);
    // A second, tighter band at another angle — holograms shift as you tilt.
    const bow2 = ctx.createLinearGradient(0, 0, w * 0.6, h);
    foil.rainbow.forEach((c, i) => bow2.addColorStop(i / (foil.rainbow!.length - 1), c));
    ctx.globalCompositeOperation = "soft-light";
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = bow2;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "source-over";
  }

  // Brushing: faint horizontal streaks of light and shade.
  for (let y = 0; y < h; y += 1) {
    ctx.globalAlpha = rand() * 0.07;
    ctx.fillStyle = rand() > 0.5 ? "#ffffff" : "#000000";
    ctx.fillRect(0, y, w, 0.6);
  }
  // Grain.
  const grains = Math.round((w * h) / 7);
  for (let i = 0; i < grains; i++) {
    ctx.globalAlpha = 0.04 + rand() * 0.1;
    ctx.fillStyle = rand() > 0.55 ? "#ffffff" : "#000000";
    ctx.fillRect(rand() * w, rand() * h, 1, 1);
  }

  // Printed star field, in the foil ink.
  ctx.globalAlpha = 0.2;
  ctx.fillStyle = foil.ink;
  const step = 34;
  for (let row = 0, y = 12; y < h + step; y += step * 0.62, row++) {
    for (let x = row % 2 ? step / 2 : 4; x < w + step; x += step) star(ctx, x, y, 3.2);
  }

  // The instruction, embossed: a light edge under dark ink.
  const big = Math.min(54, Math.max(30, w / 7.2));
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const label = COPY.foilLabel.toUpperCase();
  const sub = COPY.foilSub;
  ctx.font = `800 ${big}px ${family(displayFont)}`;
  const cy = h / 2 - big * 0.18;
  ctx.globalAlpha = 0.65;
  ctx.fillStyle = "#ffffff";
  ctx.fillText(label, w / 2, cy + 1.5);
  ctx.globalAlpha = 0.82;
  ctx.fillStyle = foil.ink;
  ctx.fillText(label, w / 2, cy);
  ctx.font = `600 ${Math.round(big * 0.32)}px ${family(textFont)}`;
  ctx.globalAlpha = 0.75;
  ctx.fillText(sub, w / 2, cy + big * 0.72);

  // A printed keyline just inside the edge.
  ctx.globalAlpha = 0.35;
  ctx.strokeStyle = foil.ink;
  ctx.lineWidth = 1;
  ctx.setLineDash([5, 4]);
  ctx.strokeRect(7.5, 7.5, w - 15, h - 15);
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;
}

/**
 * Cut the foil into shards along a jittered grid (shared corners, so they tile
 * with no gaps), each with its own fall: drift outward, drop, spin, fade.
 */
function cutShards(w: number, h: number): Shard[] {
  const cols = SCRATCH.flakeCols;
  const rows = SCRATCH.flakeRows;
  const pts: Point[][] = [];
  for (let r = 0; r <= rows; r++) {
    pts.push([]);
    for (let c = 0; c <= cols; c++) {
      const edgeX = c === 0 || c === cols;
      const edgeY = r === 0 || r === rows;
      pts[r].push({
        x: (c / cols) * w + (edgeX ? 0 : (Math.random() - 0.5) * (w / cols) * 0.6),
        y: (r / rows) * h + (edgeY ? 0 : (Math.random() - 0.5) * (h / rows) * 0.6),
      });
    }
  }
  const shards: Shard[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const quad = [pts[r][c], pts[r][c + 1], pts[r + 1][c + 1], pts[r + 1][c]];
      const x0 = Math.floor(Math.min(...quad.map((p) => p.x)));
      const y0 = Math.floor(Math.min(...quad.map((p) => p.y)));
      const x1 = Math.ceil(Math.max(...quad.map((p) => p.x)));
      const y1 = Math.ceil(Math.max(...quad.map((p) => p.y)));
      const bw = Math.max(1, x1 - x0);
      const bh = Math.max(1, y1 - y0);
      const clip = `polygon(${quad.map((p) => `${(((p.x - x0) / bw) * 100).toFixed(1)}% ${(((p.y - y0) / bh) * 100).toFixed(1)}%`).join(", ")})`;
      const cx = (x0 + x1) / 2;
      const spread = (cx - w / 2) / (w / 2);
      shards.push({
        key: `${r}-${c}`,
        x: x0,
        y: y0,
        w: bw,
        h: bh,
        clip,
        style: {
          "--dx": `${(spread * 40 + (Math.random() - 0.5) * 50).toFixed(0)}px`,
          "--dy": `${(h * 0.5 + 140 + Math.random() * 160).toFixed(0)}px`,
          "--rot": `${((Math.random() - 0.5) * 90).toFixed(0)}deg`,
          "--tilt": `${((Math.random() - 0.5) * 50).toFixed(0)}deg`,
          // Peel from the top: upper rows go first, with a scatter.
          "--delay": `${(r * 70 + Math.random() * 220).toFixed(0)}ms`,
          "--dur": `${(680 + Math.random() * 280).toFixed(0)}ms`,
        } as CSSProperties,
      });
    }
  }
  return shards;
}
