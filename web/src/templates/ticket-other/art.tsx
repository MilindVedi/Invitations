import type { SVGProps } from "react";

/**
 * Drawings for the booking window, all in palette variables so every
 * palette repaints them. The dating press is drawn in two layers so the card
 * can come out of its slot: the front (housing, ram, lever) sits above the
 * card, the back (lower body, slot mouth, plinth) below it.
 *
 * Press viewBox: 360 × 390; the slot's lower lip is at y 250.
 */

export function WindowArch() {
  return (
    <svg className="tk-arch" viewBox="0 0 1000 540" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      {/* The opening: dark booking-office interior behind a painted arch. */}
      <path d="M140 520 V240 A360 228 0 0 1 860 240 V520 Z" fill="var(--tk-window)" />
      <path
        d="M140 520 V240 A360 228 0 0 1 860 240 V520"
        fill="none"
        stroke="var(--tk-brass)"
        strokeOpacity="0.55"
        strokeWidth="10"
        vectorEffect="non-scaling-stroke"
      />
      {/* A lamp's pool on the counter inside. */}
      <ellipse cx="500" cy="470" rx="300" ry="70" fill="var(--tk-brass)" opacity="0.14" />
    </svg>
  );
}

export function Sill() {
  return (
    <svg className="tk-sill" viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <rect x="60" y="0" width="880" height="34" rx="6" fill="var(--tk-sill)" />
      <rect x="60" y="0" width="880" height="7" rx="3" fill="#fff" opacity="0.18" />
      <rect x="80" y="34" width="840" height="16" fill="#000" opacity="0.22" />
    </svg>
  );
}

const ironGrad = (id: string) => (
  <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stopColor="var(--tk-iron)" />
    <stop offset="0.32" stopColor="var(--tk-iron-lit)" />
    <stop offset="0.55" stopColor="var(--tk-iron)" />
    <stop offset="1" stopColor="var(--tk-iron)" />
  </linearGradient>
);

/** Lower body, the slot's mouth and the plinth — behind the card. */
export function PressBack(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 360 390" aria-hidden="true" focusable="false" {...props}>
      <defs>{ironGrad("tk-iron-b")}</defs>
      <path d="M44 236 H316 L330 336 H30 Z" fill="url(#tk-iron-b)" />
      <rect x="62" y="236" width="236" height="20" rx="4" fill="#000" opacity="0.55" />
      <rect x="8" y="334" width="344" height="46" rx="8" fill="url(#tk-iron-b)" />
      <rect x="8" y="334" width="344" height="6" rx="3" fill="#fff" opacity="0.12" />
      <circle cx="40" cy="358" r="7" fill="var(--tk-brass)" opacity="0.8" />
      <circle cx="320" cy="358" r="7" fill="var(--tk-brass)" opacity="0.8" />
    </svg>
  );
}

/** Housing, maker's plate, the ram and its lever — in front of the card. */
export function PressFront(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 360 390" aria-hidden="true" focusable="false" {...props}>
      <defs>{ironGrad("tk-iron-f")}</defs>
      {/* Ram and lever move together on the thunk. */}
      <g className="tk-ram">
        <rect x="150" y="4" width="60" height="70" rx="6" fill="url(#tk-iron-f)" />
        <g className="tk-lever">
          <path d="M196 30 L320 -2" stroke="var(--tk-iron)" strokeWidth="13" strokeLinecap="round" />
          <circle cx="322" cy="-2" r="17" fill="var(--tk-iron-lit)" />
          <circle cx="317" cy="-7" r="5" fill="#fff" opacity="0.28" />
        </g>
        <circle cx="180" cy="32" r="10" fill="var(--tk-brass)" />
      </g>
      <path d="M14 96 Q14 64 46 64 H314 Q346 64 346 96 V250 H14 Z" fill="url(#tk-iron-f)" />
      <rect x="14" y="64" width="332" height="8" rx="4" fill="#fff" opacity="0.1" />
      {/* Maker's plate. */}
      <rect x="96" y="120" width="168" height="62" rx="8" fill="var(--tk-brass)" />
      <rect x="104" y="128" width="152" height="46" rx="5" fill="none" stroke="var(--tk-iron)" strokeOpacity="0.45" strokeWidth="2" />
      <path d="M126 151 H234" stroke="var(--tk-iron)" strokeOpacity="0.5" strokeWidth="5" strokeLinecap="round" />
      <path d="M150 163 H210" stroke="var(--tk-iron)" strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />
      {/* The slot's upper lip. */}
      <rect x="14" y="238" width="332" height="12" fill="#000" opacity="0.28" />
      <circle cx="40" cy="96" r="6" fill="var(--tk-brass)" opacity="0.7" />
      <circle cx="320" cy="96" r="6" fill="var(--tk-brass)" opacity="0.7" />
    </svg>
  );
}

/**
 * The TC's ticket punch, side on, jaws to the left. viewBox 300 × 120; the
 * jaws meet at (10, 60), the pivot is at (78, 60).
 */
export function Punch(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 300 120" aria-hidden="true" focusable="false" {...props}>
      <g className="tk-jaw tk-jaw-top">
        <path d="M4 56 Q8 40 30 40 L84 52 L292 14 L296 28 L88 66 L30 58 Z" fill="var(--tk-iron)" />
        <path d="M150 34 L292 10 L298 26 L156 50 Z" fill="var(--tk-iron-lit)" />
        <rect x="6" y="50" width="16" height="9" rx="2" fill="var(--tk-iron-lit)" />
      </g>
      <g className="tk-jaw tk-jaw-bottom">
        <path d="M4 64 Q8 80 30 80 L84 68 L292 106 L296 92 L88 54 L30 62 Z" fill="var(--tk-iron)" />
        <path d="M150 86 L292 110 L298 94 L156 70 Z" fill="var(--tk-iron-lit)" />
      </g>
      <circle cx="78" cy="60" r="9" fill="var(--tk-brass)" />
    </svg>
  );
}
