/**
 * Banarasi artwork — the brocade's vocabulary (see DESIGN.md): the keri
 * (mango) and phool (flower) kadhua butis, the bel (vine) of the pallu border,
 * the konia corner spray and the ashrafi rosette. Inline pieces colour
 * themselves from CSS variables and one shared zari gradient (ZariDefs);
 * background tiles cannot read CSS variables, so they are generated per
 * palette (paletteTiles).
 */

import type { CSSProperties } from "react";
import type { BanarasiPalette } from "./config";

const uri = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
const f = (n: number) => Number(n.toFixed(2));

/** The keri, tip up and curling right, centred on its body — about 16 × 26. */
export const KERI = "M0 12C-5 12-8 8.5-8 4.5C-8-1.5-3-4 1-8C3-10 4-12 3.5-14C7-11 8.5-6 8 0C7.6 7 4.5 12 0 12Z";
/** The keri's inner outline — the line the weaver leaves in the ground colour. */
const KERI_INNER = "M0 8.6C-3 8.6-4.9 6.4-4.9 4C-4.9 0.4-1.8-1.2 0.6-3.7";

/** A four-petal phool with four small petals between — about 22 across. */
function phoolMarkup(fill: string, centre: string, ground: string): string {
  const big = [0, 90, 180, 270]
    .map((a) => `<ellipse cx='0' cy='-5.6' rx='2.9' ry='5.2' transform='rotate(${a})' fill='${fill}'/>`)
    .join("");
  const small = [45, 135, 225, 315]
    .map((a) => `<ellipse cx='0' cy='-5.4' rx='1.5' ry='3' transform='rotate(${a})' fill='${fill}'/>`)
    .join("");
  return `${small}${big}<circle r='3' fill='${ground}'/><circle r='2' fill='${centre}'/>`;
}

function keriMarkup(fill: string, centre: string, ground: string): string {
  return (
    `<path d='${KERI}' fill='${fill}'/>` +
    `<path d='${KERI_INNER}' fill='none' stroke='${ground}' stroke-width='1' stroke-linecap='round'/>` +
    `<circle cx='0' cy='4.6' r='2.2' fill='${centre}'/>`
  );
}

const zariGradient = (p: BanarasiPalette) =>
  `<defs><linearGradient id='z' x1='0' y1='0' x2='0.3' y2='1'>` +
  `<stop offset='0' stop-color='${p.zariLit}'/><stop offset='0.45' stop-color='${p.zari}'/><stop offset='1' stop-color='${p.zariDeep}'/>` +
  `</linearGradient></defs>`;

/* ------------------------------------------------------------ background tiles */

/**
 * The kadhua butis scattered over the field: keris (facing alternately left
 * and right, as a weaver reverses the lifting plan) and phools on a half-drop
 * grid, with single zari picks between them. 136 × 80.
 */
function butiTile(p: BanarasiPalette): string {
  const keri = (x: number, y: number, mirror: boolean) =>
    `<g transform='translate(${x} ${y}) scale(${mirror ? -0.8 : 0.8} 0.8)'>${keriMarkup("url(#z)", p.meena, p.silk)}</g>`;
  const phool = (x: number, y: number) => `<g transform='translate(${x} ${y}) scale(0.7)'>${phoolMarkup("url(#z)", p.meena, p.silk)}</g>`;
  const pick = (x: number, y: number) => `<circle cx='${x}' cy='${y}' r='1.3' fill='${p.zari}' fill-opacity='0.7'/>`;
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='136' height='80' viewBox='0 0 136 80'>${zariGradient(p)}` +
    keri(17, 20, false) + keri(85, 20, true) + phool(51, 60) + phool(119, 60) +
    pick(51, 20) + pick(119, 20) + pick(17, 60) + pick(85, 60) +
    `</svg>`;
  return uri(svg);
}

/**
 * The pallu border: zari lines, a bel (vine) with small keri leaves at its
 * crests and troughs, zari lines. Woven denser than the field, so the band
 * sits on the deep ground. 56 × 72, or 72 × 56 running down the kinara.
 */
function belTile(p: BanarasiPalette, vertical: boolean): string {
  const leaf = (x: number, y: number, rot: number) =>
    `<g transform='translate(${x} ${y}) rotate(${rot}) scale(0.58)'>${keriMarkup("url(#z)", p.meena, p.silkDeep)}</g>`;
  const body =
    `<rect width='56' height='72' fill='${p.silkDeep}'/>` +
    `<rect y='2' width='56' height='2.4' fill='url(#z)'/>` +
    `<rect y='7.2' width='56' height='1' fill='${p.zari}' fill-opacity='0.8'/>` +
    `<path d='M0 36C14 24 14 24 28 36S42 48 56 36' fill='none' stroke='${p.zari}' stroke-width='2.2'/>` +
    leaf(14, 21, 0) +
    leaf(42, 51, 180) +
    `<circle cx='42' cy='21' r='1.6' fill='${p.zari}'/>` +
    `<circle cx='14' cy='51' r='1.6' fill='${p.zari}'/>` +
    `<rect y='63.8' width='56' height='1' fill='${p.zari}' fill-opacity='0.8'/>` +
    `<rect y='67.6' width='56' height='2.4' fill='url(#z)'/>`;
  const svg = vertical
    ? `<svg xmlns='http://www.w3.org/2000/svg' width='72' height='56' viewBox='0 0 72 56'>${zariGradient(p)}<g transform='translate(72 0) rotate(90)'>${body}</g></svg>`
    : `<svg xmlns='http://www.w3.org/2000/svg' width='56' height='72' viewBox='0 0 56 72'>${zariGradient(p)}${body}</svg>`;
  return uri(svg);
}

/** The narrow kinara (selvedge border) for phones: two zari lines and a chain of diamonds. 16 × 18. */
function kinaraTile(p: BanarasiPalette): string {
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='16' height='18' viewBox='0 0 16 18'>` +
    `<rect width='16' height='18' fill='${p.silkDeep}'/>` +
    `<rect x='1' width='1.4' height='18' fill='${p.zari}'/><rect x='13.6' width='1.4' height='18' fill='${p.zari}'/>` +
    `<rect x='5.6' y='6.6' width='4.8' height='4.8' transform='rotate(45 8 9)' fill='${p.zari}'/>` +
    `<circle cx='8' cy='9' r='1' fill='${p.meena}'/>` +
    `</svg>`;
  return uri(svg);
}

/** Every per-palette tile, as CSS custom properties for the root. */
export function paletteTiles(p: BanarasiPalette): Record<string, string> {
  return {
    "--bn-butis": butiTile(p),
    "--bn-bel": belTile(p, false),
    "--bn-bel-v": belTile(p, true),
    "--bn-kinara": kinaraTile(p),
  };
}

/* ------------------------------------------------------------ inline ornaments */

/** The one zari gradient every inline ornament fills with (url(#bn-zari)). Render once per page. */
export function ZariDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="bn-backing" cx="0" cy="0" r="1">
          <stop offset="0.55" style={{ stopColor: "var(--bn-silk)" }} />
          <stop offset="1" style={{ stopColor: "var(--bn-silk)", stopOpacity: 0 }} />
        </radialGradient>
        <linearGradient id="bn-zari" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" style={{ stopColor: "var(--bn-zari-lit)" }} />
          <stop offset="0.45" style={{ stopColor: "var(--bn-zari)" }} />
          <stop offset="1" style={{ stopColor: "var(--bn-zari-deep)" }} />
        </linearGradient>
      </defs>
    </svg>
  );
}

const ZARI = "url(#bn-zari)";

function KeriShape({ ground = "var(--bn-silk)" }: { ground?: string }) {
  return (
    <>
      <path d={KERI} fill={ZARI} />
      <path d={KERI_INNER} fill="none" stroke={ground} strokeWidth="1" strokeLinecap="round" />
      <circle cx="0" cy="4.6" r="2.2" fill="var(--bn-meena)" />
    </>
  );
}

function PhoolShape({ ground = "var(--bn-silk)" }: { ground?: string }) {
  return (
    <>
      {[45, 135, 225, 315].map((a) => (
        <ellipse key={`s${a}`} cx="0" cy="-5.4" rx="1.5" ry="3" transform={`rotate(${a})`} fill={ZARI} />
      ))}
      {[0, 90, 180, 270].map((a) => (
        <ellipse key={`b${a}`} cx="0" cy="-5.6" rx="2.9" ry="5.2" transform={`rotate(${a})`} fill={ZARI} />
      ))}
      <circle r="3" fill={ground} />
      <circle r="2" fill="var(--bn-meena)" />
    </>
  );
}

/** A single buti — dividers, toppers, markers. */
export function Buti({
  kind = "keri",
  size = 24,
  ground,
  className = "",
  style,
}: {
  kind?: "keri" | "phool";
  size?: number;
  ground?: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg viewBox="-12 -15 24 30" width={size} height={size * 1.25} className={className} style={style} aria-hidden="true" focusable="false">
      {kind === "keri" ? <KeriShape ground={ground} /> : <PhoolShape ground={ground} />}
    </svg>
  );
}

/**
 * The ashrafi: eight keris around a phool, tips outward, like the gold-coin
 * motif of a heavy Banarasi. Between the names, and large at the close.
 */
export function Ashrafi({ size = 40, ground, className = "" }: { size?: number; ground?: string; className?: string }) {
  const keris = Array.from({ length: 8 }, (_, i) => {
    const a = (i * 360) / 8;
    const r = (a * Math.PI) / 180;
    return { a, x: f(Math.cos(r) * 17), y: f(Math.sin(r) * 17) };
  });
  return (
    <svg viewBox="-34 -34 68 68" width={size} height={size} className={className} aria-hidden="true" focusable="false">
      <circle r="31" fill="none" stroke="var(--bn-zari)" strokeWidth="0.8" strokeDasharray="0.1 3.2" strokeLinecap="round" />
      {keris.map(({ a, x, y }) => (
        <g key={a} transform={`translate(${x} ${y}) rotate(${a + 90}) scale(0.62)`}>
          <KeriShape ground={ground} />
        </g>
      ))}
      <g transform="scale(0.9)">
        <PhoolShape ground={ground} />
      </g>
    </svg>
  );
}

/**
 * The konia — the corner spray of a brocade: a large keri leaning into the
 * field, two smaller keris along the edges, two zari arcs hugging the corner
 * and a row of picks running off along each edge. Drawn for the top-left
 * corner; `corner` mirrors it.
 */
export function Konia({
  corner = "tl",
  size = 96,
  ground,
  backing = false,
  className = "",
  style,
}: {
  corner?: "tl" | "tr" | "bl" | "br";
  size?: number;
  ground?: string;
  /** Clear the brocade behind the spray (on the patterned field). */
  backing?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const flip = { tl: "", tr: "translate(100 0) scale(-1 1)", bl: "translate(0 100) scale(1 -1)", br: "translate(100 100) scale(-1 -1)" }[corner];
  const picks = [34, 42, 50, 58, 66, 74, 82, 90];
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} style={style} aria-hidden="true" focusable="false">
      <g transform={flip}>
        {backing ? <rect width="100" height="100" fill="url(#bn-backing)" /> : null}
        <path d="M0 24A24 24 0 0 0 24 0" fill="none" stroke={ZARI} strokeWidth="2.2" />
        <path d="M0 30A30 30 0 0 0 30 0" fill="none" stroke="var(--bn-zari)" strokeWidth="0.9" />
        <path d="M0 9A9 9 0 0 0 9 0Z" fill={ZARI} />
        {picks.map((p) => (
          <g key={p} fill="var(--bn-zari)" opacity={f(1 - (p - 34) / 70)}>
            <circle cx={p} cy="4" r="1.3" />
            <circle cx="4" cy={p} r="1.3" />
          </g>
        ))}
        <g transform="translate(46 46) rotate(135) scale(1.75)">
          <KeriShape ground={ground} />
        </g>
        <g transform="translate(58 17) rotate(90) scale(0.85)">
          <KeriShape ground={ground} />
        </g>
        <g transform="translate(17 58) rotate(180) scale(-0.85 0.85)">
          <KeriShape ground={ground} />
        </g>
      </g>
    </svg>
  );
}

/** Under every heading: a short length of border — zari lines, two picks, a phool. */
export function WovenRule({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 168 20" width="168" height="20" className={className} aria-hidden="true" focusable="false">
      <rect x="0" y="8.6" width="58" height="1.6" fill={ZARI} />
      <rect x="110" y="8.6" width="58" height="1.6" fill={ZARI} />
      <rect x="62" y="6.8" width="5.2" height="5.2" transform="rotate(45 64.6 9.4)" fill="var(--bn-zari)" />
      <rect x="100.8" y="6.8" width="5.2" height="5.2" transform="rotate(45 103.4 9.4)" fill="var(--bn-zari)" />
      <g transform="translate(84 9.6) scale(0.72)">
        <PhoolShape />
      </g>
    </svg>
  );
}
