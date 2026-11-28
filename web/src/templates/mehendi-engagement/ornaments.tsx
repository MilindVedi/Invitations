/**
 * Mehendi's smaller motifs, all inline SVG coloured by the palette:
 * background tiles (the bel vine, the kangan band, grain), the tikki ring,
 * the keri marker, the keri photo mask, the closing peacocks and the lotus.
 */

import type { CSSProperties, ReactNode } from "react";
import { pol, svgUrl } from "./geometry";

/* ------------------------------------------------------------ tiles (CSS backgrounds) */

/** The bel: a henna vine that runs down the forearm, leaves and tendrils alternating. */
export function vineTile(color: string): string {
  return svgUrl(
    `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='112' viewBox='0 0 40 112'><g fill='none' stroke='${color}' stroke-width='1.25' stroke-linecap='round' stroke-linejoin='round'><path d='M20 0C31 18 31 38 20 56C9 74 9 94 20 112'/><path d='M28.2 27C30.5 20 35 16.5 39 16.5C37.6 23 33.4 26.8 28.2 27Z'/><path d='M28.6 26.4L35.4 19.6' stroke-width='0.8'/><path d='M11.8 83C9.5 76 5 72.5 1 72.5C2.4 79 6.6 82.8 11.8 83Z'/><path d='M11.4 82.4L4.6 75.6' stroke-width='0.8'/><path d='M26.6 44.5C30.5 46 31.6 50.4 28.6 51.8C26.6 52.6 25.4 50.6 27 49.6'/><path d='M13.4 100.5C9.5 102 8.4 106.4 11.4 107.8C13.4 108.6 14.6 106.6 13 105.6'/></g><g fill='${color}'><circle cx='33.5' cy='33.5' r='1.25'/><circle cx='36.6' cy='29.4' r='0.9'/><circle cx='6.5' cy='89.5' r='1.25'/><circle cx='3.4' cy='85.4' r='0.9'/></g></svg>`,
  );
}

const KANGAN_BODY = (c: string) =>
  `<g fill='none' stroke='${c}' stroke-linecap='round'><path d='M0 3H24' stroke-width='1.3'/><path d='M0 7H24' stroke-width='0.8'/><path d='M0 7A6 6 0 0 0 12 7A6 6 0 0 0 24 7' stroke-width='1'/><path d='M0 21H24' stroke-width='0.8'/><path d='M0 30L6 23.5L12 30L18 23.5L24 30M0 30L6 36.5L12 30L18 36.5L24 30' stroke-width='0.8'/><path d='M0 39H24' stroke-width='0.8'/><path d='M0 43H24' stroke-width='1.3'/></g><g fill='${c}'><circle cx='6' cy='16.6' r='1.35'/><circle cx='0' cy='11' r='0.85'/><circle cx='24' cy='11' r='0.85'/><circle cx='12' cy='11' r='0.85'/><circle cx='6' cy='30' r='1.05'/><circle cx='18' cy='30' r='1.05'/></g>`;

/** The kangan: the bangle lines drawn where the hand meets the wrist. Horizontal tile, 24×46. */
export function kanganTile(color: string): string {
  return svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='24' height='46' viewBox='0 0 24 46'>${KANGAN_BODY(color)}</svg>`);
}

/** The same band turned upright (46×24) for the desktop wrist. */
export function kanganTileVertical(color: string): string {
  return svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='46' height='24' viewBox='0 0 46 24'><g transform='matrix(0 1 1 0 0 0)'>${KANGAN_BODY(color)}</g></svg>`);
}

/** Fine grain so the paper reads as a surface, not a flat fill. */
export function grainTile(color: string): string {
  const hex = color.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((n) => (parseInt(hex.slice(n, n + 2), 16) / 255).toFixed(3));
  return svgUrl(
    `<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} 0.22 0 0 0 -0.06'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`,
  );
}

/** A keri (paisley) — the photo mask for story moments. 100×130 box, tip leaning right. */
export const KERI_PATH = "M50 128C22 128 2 108 2 80C2 52 22 38 40 24C52 14 62 7 70 0C74 16 80 30 88 44C95 57 98 68 98 80C98 108 78 128 50 128Z";
export const KERI_MASK = svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 130' preserveAspectRatio='none'><path d='${KERI_PATH}' fill='#000'/></svg>`);

/* ------------------------------------------------------------ motifs */

/** The small paisley that hangs on the vine at each heading. */
export function KeriMark({ className = "", filled = false }: { className?: string; filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 32" className={className} aria-hidden="true">
      <path
        d="M12 31C5 31 1.5 26 1.5 20C1.5 13 6 9 10 6C13 4 15 2 16 0.6C17.5 4 18 7 19.5 10C21.5 14 22.5 17 22.5 20.5C22.5 26.5 18.5 31 12 31Z"
        fill={filled ? "var(--mh-glow)" : "var(--mh-paper)"}
        stroke="var(--mh-line)"
        strokeWidth="1.3"
        className="mh-keri-body"
      />
      <circle cx="12" cy="21" r="4.6" fill="none" stroke={filled ? "var(--mh-paper-light)" : "var(--mh-line)"} strokeWidth="1" />
      <circle cx="12" cy="21" r="1.5" fill={filled ? "var(--mh-paper-light)" : "var(--mh-line)"} />
    </svg>
  );
}

/** A small flower knotted onto the vine — story moments. */
export function VineFlower({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="-12 -12 24 24" className={className} aria-hidden="true">
      {[0, 60, 120, 180, 240, 300].map((a) => {
        const [x, y] = pol(6, a);
        return <circle key={a} cx={x} cy={y} r="3.6" fill="var(--mh-paper)" stroke="var(--mh-line)" strokeWidth="1" />;
      })}
      <circle r="3" fill="var(--mh-line)" />
    </svg>
  );
}

/**
 * The tikki: a round motif with a scalloped, dotted edge. Holds an event date
 * or the countdown; children are laid over its centre.
 */
export function Tikki({ className = "", children, rich = false }: { className?: string; children?: ReactNode; rich?: boolean }) {
  const bumps = rich ? 20 : 16;
  let d = `M${pol(39, 0).join(" ")}`;
  for (let k = 0; k < bumps; k++) {
    const a0 = (k * 360) / bumps;
    const a1 = ((k + 1) * 360) / bumps;
    const span = (a1 - a0) * 0.15;
    d += `C${pol(46, a0 + span).join(" ")} ${pol(46, a1 - span).join(" ")} ${pol(39, a1).join(" ")}`;
  }
  return (
    <div className={`mh-tikki ${className}`}>
      <svg viewBox="-50 -50 100 100" aria-hidden="true">
        <circle r="35.5" fill="var(--mh-paper-light)" stroke="var(--mh-line)" strokeWidth="0.9" />
        {rich ? <circle r="32" fill="none" stroke="var(--mh-line)" strokeWidth="0.6" strokeDasharray="0.1 2.6" strokeLinecap="round" /> : null}
        <path d={d} fill="none" stroke="var(--mh-line)" strokeWidth="1" />
        {Array.from({ length: bumps }, (_, k) => {
          const [x, y] = pol(48.4, ((k + 0.5) * 360) / bumps);
          return <circle key={k} cx={x} cy={y} r="1.15" fill="var(--mh-line)" />;
        })}
      </svg>
      <div className="mh-tikki-face">{children}</div>
    </div>
  );
}

/** The lotus linework (viewBox 0 0 100 72). `draw` marks the strokes for the piping animation. */
function LotusArt({ draw = false }: { draw?: boolean }) {
  const p = draw ? { pathLength: 1, className: "mh-draw" } : {};
  return (
    <>
      <g fill="none" stroke="var(--mh-line)" strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round">
        <path {...p} d="M50 6C59 19 61 36 50 53C39 36 41 19 50 6Z" />
        <path {...p} d="M50 53C44 41 36 29 25 24C25 39 34 51 50 53Z" />
        <path {...p} d="M50 53C56 41 64 29 75 24C75 39 66 51 50 53Z" />
        <path {...p} d="M47 55C34 54 20 46 9 37C13 50 28 58 47 57" />
        <path {...p} d="M53 55C66 54 80 46 91 37C87 50 72 58 53 57" />
        <path {...p} d="M50 16V44" strokeWidth="0.8" />
        <path {...p} d="M26 61C40 65 60 65 74 61" />
      </g>
      <g fill="var(--mh-line)">
        {[34, 42, 50, 58, 66].map((x, k) => (
          <circle key={x} cx={x} cy={k === 2 ? 69.5 : 68.6} r="1.3" />
        ))}
      </g>
    </>
  );
}

/** A front-view lotus — the thank-you mark (it pipes itself) and the closing centrepiece. */
export function Lotus({ className = "", draw = false, style }: { className?: string; draw?: boolean; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 100 72" className={className} style={style} aria-hidden="true">
      <LotusArt draw={draw} />
    </svg>
  );
}

/** One peacock in profile, facing right. Mirrored for the pair at the close. */
function Peacock({ mirrored = false }: { mirrored?: boolean }) {
  const eyes: [number, number, number][] = [
    [12, 76, -30],
    [6, 94, -60],
    [14, 108, -95],
    [28, 66, -10],
    [26, 86, -45],
    [32, 102, -80],
  ];
  return (
    <g transform={mirrored ? "translate(280 0) scale(-1 1)" : undefined}>
      <g fill="none" stroke="var(--mh-line)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
        {/* tail sweeps */}
        <path d="M50 84C36 76 20 70 8 70" />
        <path d="M51 87C36 86 18 90 4 98" />
        <path d="M53 90C42 96 28 104 18 114" />
        {eyes.map(([x, y, rot]) => (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${rot})`}>
            <path d="M0 -8C5 -4 5.5 3 0 7C-5.5 3 -5 -4 0 -8Z" fill="var(--mh-paper)" />
            <circle r="2.4" />
            <circle r="0.9" fill="var(--mh-line)" stroke="none" />
          </g>
        ))}
        {/* body */}
        <path d="M79 27C73 37 75 49 71 59C65 71 56 77 47 81L51 89C65 93 82 87 88 73C94 59 91 41 88 28" fill="var(--mh-paper)" />
        <path d="M58 80C62 70 72 64 81 66C79 76 70 82 58 80Z" />
        <path d="M63 77C66 73 70 71 74 71M66 80C69 77 73 75 77 75" strokeWidth="0.8" />
        {/* head, beak, crest */}
        <circle cx="84" cy="22" r="6" fill="var(--mh-paper)" />
        <path d="M89.5 20.5L98 23L89.5 25.5" />
        <path d="M82 16.5L77 6M84 16L84 4.5M86 16.5L91 6.5" strokeWidth="0.9" />
      </g>
      <g fill="var(--mh-line)">
        <circle cx="85.6" cy="21" r="1.1" />
        <circle cx="77" cy="5.5" r="1.7" />
        <circle cx="84" cy="3.8" r="1.7" />
        <circle cx="91.2" cy="5.8" r="1.7" />
      </g>
    </g>
  );
}

/** Two peacocks facing a lotus — the closing motif of a bridal mehendi. */
export function PeacockPair({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 280 120" className={className} aria-hidden="true">
      <Peacock />
      <Peacock mirrored />
      <g transform="translate(113 52) scale(0.54)">
        <LotusArt />
      </g>
      <g fill="var(--mh-line)">
        {[50, 64, 78, 92, 188, 202, 216, 230].map((x) => (
          <circle key={x} cx={x} cy="100" r="1.2" />
        ))}
      </g>
    </svg>
  );
}
