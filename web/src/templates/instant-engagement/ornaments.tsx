import type { CSSProperties } from "react";
import type { Doodle as DoodleKind, Lay } from "./model";

/**
 * The scrapbook's bits: hand-drawn doodles, the heading squiggle, washi tape,
 * a push pin and the camera. All inline SVG or CSS, no image files, and all
 * decorative (aria-hidden).
 */

const DOODLE_PATHS: Record<DoodleKind, string[]> = {
  heart: ["M24 40.5C11 31.5 4.5 23.5 7.6 15.2 10.6 7.4 20.4 7.6 24 15c3.4-7.6 13.3-7.9 16.4-.3 3.3 8.2-3.2 16.6-16.4 25.8", "M24.6 40.2l1.8 1.6"],
  star: ["M24 5.5l5.2 12.7 13.3.8-10.3 8.6 3.4 13.1L24 33.4l-11.6 7.3 3.4-13.1L5.5 19l13.3-.8z"],
  ring: ["M35.2 30.4a11.4 11.4 0 1 1-22.6-.6 11.4 11.4 0 0 1 22.6.6z", "M18.3 13.1L24 7l5.8 6.1-5.8 6.3z", "M20.6 9.4l6.8 0"],
  sparkle: ["M24 5c1.6 11.7 5.6 16.8 18 19-12.4 2.2-16.4 7.3-18 19-1.6-11.7-5.6-16.8-18-19 12.4-2.2 16.4-7.3 18-19z"],
  smile: ["M40.5 24.4c0 9.2-7.2 16.4-16.4 16.4S7.5 33.6 7.5 24.3 14.9 7.6 24.1 7.6s16.4 7.6 16.4 16.8z", "M17.6 20.2v2.4", "M30.3 20.1v2.4", "M16.4 29c4.4 5.2 11 5.4 15.4.2"],
};

export function Doodle({ kind, size = 48, className = "", style }: { kind: DoodleKind; size?: number; className?: string; style?: CSSProperties }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      aria-hidden="true"
      focusable="false"
    >
      {DOODLE_PATHS[kind].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

/** The wobbly pen line under a heading. */
export function Squiggle({ className = "" }: { className?: string }) {
  return (
    <svg width="92" height="14" viewBox="0 0 92 14" fill="none" className={`in-squiggle ${className}`} aria-hidden="true" focusable="false">
      <path
        d="M2.5 8.5c6-5.2 11.3 4.6 17.5-.6s11.4-4.8 17.2.4 11.6 4.9 17.4-.2 11.2-5 17.2.3 10.6 3.9 17.7-1.1"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** A strip of washi tape: translucent, striped, torn ends. */
export function Tape({ tape, className = "" }: { tape: Lay["tape"]; className?: string }) {
  return (
    <span
      className={`in-tape ${className}`}
      style={{ "--tape": tape.colour, "--tape-x": `${tape.x}%`, "--tape-r": `${tape.angle}deg` } as CSSProperties}
      aria-hidden="true"
    />
  );
}

/** Shared SVG definitions, rendered once per page so ids stay unique. */
export function SvgDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="in-pin-shade" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0.5" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.32" />
        </radialGradient>
      </defs>
    </svg>
  );
}

export function Pin({ className = "" }: { className?: string }) {
  return (
    <svg width="30" height="34" viewBox="0 0 30 34" className={`in-pin ${className}`} aria-hidden="true" focusable="false">
      <ellipse cx="17" cy="31" rx="6" ry="2" fill="rgb(0 0 0 / 0.18)" />
      <path d="M15 18v12" stroke="#8B8B8B" strokeWidth="2" strokeLinecap="round" />
      <circle cx="15" cy="12" r="10" fill="var(--in-accent)" />
      <circle cx="15" cy="12" r="10" fill="url(#in-pin-shade)" />
      <ellipse cx="11.5" cy="8.5" rx="3.4" ry="2.4" fill="#fff" opacity="0.55" />
    </svg>
  );
}

/**
 * The instant camera, front on, drawn like a sticker: a chunky body with an
 * ink outline, a band across, a big lens, flash and viewfinder. The slot at
 * the bottom is where the photo comes out (its position is mirrored in the
 * CSS as --in-slot).
 */
export function Camera({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 152" className={className} aria-hidden="true" focusable="false">
      {/* viewfinder housing on top */}
      <rect x="34" y="2" width="74" height="24" rx="9" fill="var(--in-camera)" stroke="var(--in-ink)" strokeWidth="3" />
      <rect x="226" y="6" width="34" height="18" rx="6" fill="var(--in-camera)" stroke="var(--in-ink)" strokeWidth="3" />
      {/* body */}
      <rect x="5" y="16" width="310" height="130" rx="30" fill="var(--in-camera)" stroke="var(--in-ink)" strokeWidth="3" />
      <clipPath id="in-cam-body">
        <rect x="6.5" y="17.5" width="307" height="127" rx="28.5" />
      </clipPath>
      <rect x="0" y="70" width="320" height="16" fill="var(--in-band)" clipPath="url(#in-cam-body)" />
      <path d="M6.5 70h307M6.5 86h307" stroke="var(--in-ink)" strokeWidth="1.5" opacity="0.35" clipPath="url(#in-cam-body)" />
      {/* viewfinder window and flash */}
      <rect x="40" y="32" width="38" height="24" rx="7" fill="#2A2B30" stroke="#8C8C92" strokeWidth="2" />
      <path d="M47 38l8-1" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity="0.5" />
      <rect x="222" y="30" width="66" height="30" rx="7" fill="#F7F4EC" stroke="var(--in-ink)" strokeWidth="2.5" />
      <path d="M232 38v14M241 38v14M250 38v14M259 38v14M268 38v14M277 38v14" stroke="#C9C3B6" strokeWidth="2" strokeLinecap="round" />
      {/* lens */}
      <circle cx="160" cy="78" r="50" fill="#D2CCC1" stroke="var(--in-ink)" strokeWidth="3" />
      <circle cx="160" cy="78" r="40" fill="#2A2B30" />
      <circle cx="160" cy="78" r="28" fill="#15161A" stroke="#4A4B52" strokeWidth="3" />
      <circle cx="160" cy="78" r="13" fill="#2F3A52" />
      <ellipse cx="149" cy="66" rx="9" ry="5.5" fill="#fff" opacity="0.38" transform="rotate(-30 149 66)" />
      <circle cx="173" cy="91" r="3" fill="#fff" opacity="0.2" />
      {/* shutter button */}
      <circle cx="40" cy="112" r="12" fill="var(--in-band)" stroke="var(--in-ink)" strokeWidth="3" />
      {/* the slot */}
      <rect x="30" y="126" width="260" height="9" rx="4.5" fill="#15161A" />
    </svg>
  );
}
