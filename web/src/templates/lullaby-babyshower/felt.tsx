import type { ReactNode } from "react";
import { seeded } from "../kit/random";

/**
 * Every drawn object in Lullaby is a piece of felt: a flat face, a darker cut
 * edge peeking out below it (the felt's thickness), a running stitch just
 * inside the edge, and a fuzzy hand-cut outline from the #lb-felt filter.
 * Colours come from the palette's CSS variables. Server-safe: no hooks.
 */

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Filters shared by every felt piece — rendered once by the template root. */
export function FeltDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}>
      <defs>
        <filter id="lb-felt" x="-8%" y="-8%" width="116%" height="116%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.2" xChannelSelector="R" yChannelSelector="G" result="fuzzy" />
          <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" seed="11" result="fibre" />
          <feColorMatrix in="fibre" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.5 -0.82" result="speck" />
          <feComposite in="speck" in2="fuzzy" operator="in" result="speckIn" />
          <feMerge>
            <feMergeNode in="fuzzy" />
            <feMergeNode in="speckIn" />
          </feMerge>
        </filter>
      </defs>
    </svg>
  );
}

/** Face + cut edge + stitches, all through the felt filter. */
function Felt({ face, edge, children, stitches, offset = [1.2, 1.9] }: { face: string; edge: string; children: ReactNode; stitches?: ReactNode; offset?: [number, number] }) {
  return (
    <g filter="url(#lb-felt)">
      <g fill={edge} transform={`translate(${offset[0]} ${offset[1]})`}>
        {children}
      </g>
      <g fill={face}>{children}</g>
      {stitches}
    </g>
  );
}

const stitch = (color: string, width = 1.5, dash = "3.6 3") => ({
  fill: "none",
  stroke: color,
  strokeWidth: width,
  strokeDasharray: dash,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
});

/* ------------------------------------------------------------ shapes */

/** A five-point star with softly rounded points. */
export function starPath(cx: number, cy: number, outer: number, inner: number): string {
  const pts: [number, number][] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? inner : outer;
    pts.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a)]);
  }
  let d = "";
  pts.forEach((p, i) => {
    const prev = pts[(i + 9) % 10];
    const next = pts[(i + 1) % 10];
    const t = i % 2 ? 0.12 : 0.24;
    const a = [p[0] + (prev[0] - p[0]) * t, p[1] + (prev[1] - p[1]) * t];
    const b = [p[0] + (next[0] - p[0]) * t, p[1] + (next[1] - p[1]) * t];
    d += `${i === 0 ? "M" : "L"}${r2(a[0])} ${r2(a[1])}Q${r2(p[0])} ${r2(p[1])} ${r2(b[0])} ${r2(b[1])}`;
  });
  return `${d}Z`;
}

const CRESCENT = "M61.3 10A55 55 0 1 0 110 88A46 46 0 1 1 61.3 10Z";
const CRESCENT_STITCH = "M46.6 16.8A50 50 0 1 0 97.4 98.2A50 50 0 0 1 46.6 16.8Z";
const CLOUD = "M24 66C10 66 5 53 13 45C9 32 23 23 34 29C38 14 60 9 68 24C76 15 95 19 95 34C108 32 117 46 109 58C107 63 101 66 95 66Z";

/** The sleeping crescent moon — viewBox 120 × 130. */
export function MoonArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="-2 0 124 132" className={className} aria-hidden="true" focusable="false">
      <Felt
        face="var(--lb-moon)"
        edge="var(--lb-moon-edge)"
        stitches={
          <>
            <path d={CRESCENT_STITCH} {...stitch("var(--lb-moon-edge)", 1.6, "4 3.4")} />
            <path d="M16.5 46.5Q23.5 53 30.5 46.5" fill="none" stroke="var(--lb-ink)" strokeWidth="2.1" strokeLinecap="round" />
            <path d="M18.5 50.5l-1.6 2.4M23.5 52.3v2.8M28.5 50.5l1.6 2.4" stroke="var(--lb-ink)" strokeWidth="1.3" strokeLinecap="round" />
            <circle cx="21" cy="61" r="4.6" fill="var(--lb-ear)" opacity="0.75" />
            <path d="M27 69.5q3.2 2.6 6.4 0" fill="none" stroke="var(--lb-ink)" strokeWidth="1.6" strokeLinecap="round" />
          </>
        }
      >
        <path d={CRESCENT} />
      </Felt>
    </svg>
  );
}

/** A felt star with a cross-stitch at its heart — viewBox 100 × 100. */
export function StarArt({ alt = false, className = "" }: { alt?: boolean; className?: string }) {
  const face = alt ? "var(--lb-star-alt)" : "var(--lb-star)";
  const edge = alt ? "var(--lb-star-alt-edge)" : "var(--lb-star-edge)";
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true" focusable="false">
      <Felt
        face={face}
        edge={edge}
        stitches={
          <>
            <path d={starPath(50, 53, 37, 17)} {...stitch(edge, 1.7)} />
            <path d="M45 48l10 10M55 48L45 58" stroke="var(--lb-stitch)" strokeWidth="2" strokeLinecap="round" />
          </>
        }
      >
        <path d={starPath(50, 53, 47, 22)} />
      </Felt>
    </svg>
  );
}

/** A puffy felt cloud — viewBox 120 × 76. */
export function CloudArt({ back = false, className = "" }: { back?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 120 76" className={className} aria-hidden="true" focusable="false">
      <Felt
        face={back ? "var(--lb-cloud-back)" : "var(--lb-cloud)"}
        edge="var(--lb-cloud-edge)"
        stitches={<path d={CLOUD} transform="translate(60 45) scale(0.84) translate(-60 -45)" {...stitch("var(--lb-cloud-edge)", 1.9)} />}
      >
        <path d={CLOUD} />
      </Felt>
    </svg>
  );
}

/** A little elephant in a scalloped jhool, facing right — viewBox 130 × 96. */
export function ElephantArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 130 96" className={className} aria-hidden="true" focusable="false">
      {/* Far legs sit behind the body, in the felt's shadow colour. */}
      <g filter="url(#lb-felt)" fill="var(--lb-elephant-edge)">
        <rect x="39" y="58" width="12" height="28" rx="5.5" />
        <rect x="86" y="56" width="11" height="28" rx="5.5" />
      </g>
      <path d="M20 47C12 48 9.5 54 11 61" fill="none" stroke="var(--lb-elephant-edge)" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="11.2" cy="62.5" r="3" fill="var(--lb-elephant-edge)" />
      <Felt
        face="var(--lb-elephant)"
        edge="var(--lb-elephant-edge)"
        stitches={<ellipse cx="55" cy="50" rx="31" ry="19.5" {...stitch("var(--lb-cream)", 1.4)} opacity="0.85" />}
      >
        <ellipse cx="56" cy="50" rx="38" ry="26" />
        <circle cx="94" cy="41" r="21" />
        <path d="M108 47C117 53 120 64 116 73C113.5 79 105.5 79.5 106.5 73.5C108 67 107 60 99 56Z" />
        <rect x="26" y="60" width="13" height="28" rx="6" />
        <rect x="73" y="60" width="13" height="28" rx="6" />
      </Felt>
      {/* The jhool: a scalloped blanket, the way temple elephants are dressed. */}
      <Felt
        face="var(--lb-blanket)"
        edge="var(--lb-blanket-edge)"
        offset={[0.8, 1.4]}
        stitches={
          <>
            <path d="M38 30C48 26 63 25.5 73 29" {...stitch("var(--lb-cream)", 1.4, "3 2.6")} />
            <circle cx="46" cy="40" r="2" fill="var(--lb-cream)" />
            <circle cx="56" cy="38" r="2" fill="var(--lb-cream)" />
            <circle cx="66" cy="40" r="2" fill="var(--lb-cream)" />
          </>
        }
      >
        <path d="M34 28C46 22 64 21.5 77 26L79 50C75.5 55 71.5 50 67.5 54.5C63.5 59 60 53 56 57C52 61 48.5 55 44.5 57.5C40.5 60 37.5 55 34.5 54Z" />
      </Felt>
      <Felt
        face="var(--lb-ear)"
        edge="var(--lb-elephant-edge)"
        offset={[0.8, 1.2]}
        stitches={<path d="M86.5 34C78.5 33 75 42 77.5 49C79.5 54.5 87 54 88 48" {...stitch("var(--lb-elephant-edge)", 1.3, "2.8 2.4")} />}
      >
        <path d="M87 28C75 26 69 40 72.5 50C75.5 58.5 88 59 90.5 50C92.5 42 95 29.5 87 28Z" />
      </Felt>
      <circle cx="101" cy="37.5" r="2.7" fill="var(--lb-ink)" />
      <circle cx="101.9" cy="36.6" r="0.85" fill="var(--lb-cream)" />
    </svg>
  );
}

/* ------------------------------------------------------------ hoop */

/** Birch embroidery hoop seen from slightly below, in the 100 × 118 mobile space. */
export function HoopBack() {
  return (
    <g>
      <path d="M8 18A42 6 0 0 1 92 18" fill="none" stroke="var(--lb-wood-dark)" strokeWidth="2.6" />
      <path d="M8 18A42 6 0 0 1 92 18" fill="none" stroke="var(--lb-wood)" strokeWidth="1.5" transform="translate(0 -0.35)" />
      <rect x="47.6" y="9.2" width="4.8" height="3.8" rx="0.8" fill="var(--lb-wood-dark)" />
    </g>
  );
}

export function HoopFront() {
  return (
    <g>
      <path d="M8 18A42 6 0 0 0 92 18" fill="none" stroke="var(--lb-wood-dark)" strokeWidth="2.8" />
      <path d="M8 18A42 6 0 0 0 92 18" fill="none" stroke="var(--lb-wood)" strokeWidth="1.6" transform="translate(0 -0.4)" />
      <path d="M20 22.4A42 6 0 0 0 50 24" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="0.5" transform="translate(0 -0.9)" />
    </g>
  );
}

/* ------------------------------------------------------------ cloud bank */

function humps(rand: () => number, top: number, bottom: number, width: number, minW: number, maxW: number, minH: number, maxH: number) {
  let d = `M0 ${bottom}L0 ${top}`;
  let edge = `M0 ${top}`;
  let x = 0;
  while (x < width) {
    const w = Math.min(minW + rand() * (maxW - minW), width - x + 10);
    const h = minH + rand() * (maxH - minH);
    const seg = `A${r2(w / 2)} ${r2(h)} 0 0 1 ${r2(x + w)} ${top}`;
    d += seg;
    edge += seg;
    x += w;
  }
  d += `L${r2(x)} ${bottom}`;
  let bx = x;
  while (bx > 0) {
    const w = Math.min(26 + rand() * 30, bx);
    d += `A${r2(w / 2)} ${r2(4 + rand() * 4)} 0 0 1 ${r2(bx - w)} ${bottom}`;
    bx -= w;
  }
  return { d: `${d}Z`, edge };
}

/** Where evening turns into night: two rows of felt clouds, night showing beneath. */
export function CloudBank({ seed }: { seed: number }) {
  const rand = seeded(seed);
  const back = humps(rand, 46, 92, 1600, 70, 130, 18, 34);
  const front = humps(rand, 70, 112, 1600, 60, 120, 16, 30);
  return (
    <svg className="lb-cloudbank" viewBox="0 0 1600 130" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <rect x="0" y="80" width="1600" height="50" fill="var(--lb-night)" />
      <g filter="url(#lb-felt)">
        <path d={back.d} fill="var(--lb-cloud-edge)" transform="translate(1.5 2.5)" />
        <path d={back.d} fill="var(--lb-cloud-back)" />
        <path d={back.edge} transform="translate(0 6)" {...stitch("var(--lb-cloud-edge)", 1.8, "5 4")} />
      </g>
      <g filter="url(#lb-felt)">
        <path d={front.d} fill="var(--lb-cloud-edge)" transform="translate(1.5 2.5)" />
        <path d={front.d} fill="var(--lb-cloud)" />
        <path d={front.edge} transform="translate(0 6)" {...stitch("var(--lb-cloud-edge)", 1.8, "5 4")} />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------ night sky */

/** A tile of cross-stitched stars for the night background (colours are baked in, so it takes the palette's cream). */
export function starTile(cream: string, seed: number): string {
  const rand = seeded(seed);
  const W = 360;
  const H = 520;
  let marks = "";
  for (let i = 0; i < 18; i++) {
    const x = r2(10 + rand() * (W - 20));
    const y = r2(10 + rand() * (H - 20));
    const s = r2(2 + rand() * 2.6);
    const o = r2(0.22 + rand() * 0.4);
    marks +=
      i % 4 === 0
        ? `<circle cx='${x}' cy='${y}' r='1.3' fill='${cream}' fill-opacity='${o}'/>`
        : `<path d='M${r2(x - s)} ${r2(y - s)}L${r2(x + s)} ${r2(y + s)}M${r2(x + s)} ${r2(y - s)}L${r2(x - s)} ${r2(y + s)}' stroke='${cream}' stroke-opacity='${o}' stroke-width='1.3' stroke-linecap='round'/>`;
  }
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${W}' height='${H}'>${marks}</svg>`)}")`;
}

/** Fine felt fibres for patches and buttons. */
export const FIBRE = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='f'><feTurbulence type='fractalNoise' baseFrequency='1.1' numOctaves='2' seed='3'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.9 -0.38'/></filter><rect width='160' height='160' filter='url(#f)'/></svg>",
)}")`;

/* ------------------------------------------------------------ small things */

/** A tiny felt sun (daytime event) or moon (evening event) beside a time. */
export function TimeOfDay({ daytime }: { daytime: boolean }) {
  return daytime ? (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true" focusable="false">
      <g stroke="var(--lb-moon)" strokeWidth="1.6" strokeLinecap="round">
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i * Math.PI) / 4;
          return <path key={i} d={`M${r2(12 + 7.6 * Math.cos(a))} ${r2(12 + 7.6 * Math.sin(a))}L${r2(12 + 10 * Math.cos(a))} ${r2(12 + 10 * Math.sin(a))}`} />;
        })}
      </g>
      <circle cx="12" cy="12" r="5" fill="var(--lb-moon)" />
    </svg>
  ) : (
    <svg viewBox="0 0 120 130" className="h-5 w-5 shrink-0" aria-hidden="true" focusable="false">
      <path d={CRESCENT} fill="var(--lb-moon)" />
    </svg>
  );
}

/** A two-hole sewing button: the RSVP choice marker. Stitched through when chosen (CSS). */
export function SewingButton() {
  return (
    <svg viewBox="0 0 28 28" className="lb-sew h-7 w-7 shrink-0" aria-hidden="true" focusable="false">
      <circle className="lb-sew-face" cx="14" cy="14" r="11.5" />
      <circle cx="14" cy="14" r="8.2" fill="none" className="lb-sew-rim" strokeWidth="1" />
      <circle cx="10.6" cy="10.6" r="1.7" className="lb-sew-hole" />
      <circle cx="17.4" cy="10.6" r="1.7" className="lb-sew-hole" />
      <circle cx="10.6" cy="17.4" r="1.7" className="lb-sew-hole" />
      <circle cx="17.4" cy="17.4" r="1.7" className="lb-sew-hole" />
      <path className="lb-sew-thread" d="M10.6 10.6L17.4 17.4M17.4 10.6L10.6 17.4" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** A little wooden peg for the photo garland. */
export function Peg() {
  return (
    <svg viewBox="0 0 12 26" className="lb-peg" aria-hidden="true" focusable="false">
      <rect x="2" y="1" width="8" height="24" rx="2" fill="var(--lb-wood)" />
      <rect x="2" y="1" width="8" height="24" rx="2" fill="none" stroke="var(--lb-wood-dark)" strokeWidth="1" />
      <path d="M6 2v22" stroke="var(--lb-wood-dark)" strokeWidth="0.8" />
      <rect x="1" y="11" width="10" height="3" rx="1" fill="#b9b2a6" />
    </svg>
  );
}
