/**
 * The few painted marks Naam uses — all drawn as a signwriter would paint
 * them, as solid tapered shapes in one colour, never as outlines.
 */

/** A purna kalash: pot, five mango leaves, a coconut. Painted in currentColor. */
export function Kalash({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 52" className={className} aria-hidden="true" focusable="false">
      <g fill="currentColor">
        <circle cx="24" cy="13.5" r="6.2" />
        <path d="M24 22c-3-4-9-6.5-14-6 2.6 3.8 7.5 6.3 14 6Z" />
        <path d="M24 22c3-4 9-6.5 14-6-2.6 3.8-7.5 6.3-14 6Z" />
        <path d="M23.6 22.4c-4.6-1.4-10.4-.6-14.6 2.6 4.4 1.6 9.8 1 14.6-2.6Z" />
        <path d="M24.4 22.4c4.6-1.4 10.4-.6 14.6 2.6-4.4 1.6-9.8 1-14.6-2.6Z" />
        <rect x="16.5" y="23.2" width="15" height="3.4" rx="1.4" />
        <path d="M18 27.6h12c.6 1.4 1.8 2.4 3.6 3.4 3.6 2 5.6 5.4 5.6 9.2 0 5.6-6.4 8.4-15.2 8.4s-15.2-2.8-15.2-8.4c0-3.8 2-7.2 5.6-9.2 1.8-1 3-2 3.6-3.4Z" />
        <rect x="15" y="49.2" width="18" height="2.4" rx="1.2" />
      </g>
      {/* The kumkum band and dots on the pot, cut out of the paint. */}
      <g fill="var(--nm-plate)">
        <path d="M10.2 37.4c4.4 1.6 9 2.2 13.8 2.2s9.4-.6 13.8-2.2l.5 2c-4.6 1.6-9.4 2.3-14.3 2.3s-9.7-.7-14.3-2.3Z" />
        <circle cx="24" cy="33.2" r="1.5" />
        <circle cx="18.4" cy="33.9" r="1" />
        <circle cx="29.6" cy="33.9" r="1" />
      </g>
    </svg>
  );
}

/** The swash under the name: two tapered strokes and a diamond, symmetrical. */
export function Flourish({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 18" className={className} aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid meet">
      <g fill="currentColor">
        <path d="M111 9C88 1 52 15.5 6 7.6 50 14.6 86 7.4 111 9Z" />
        <path d="M129 9c23-8 59 6.5 105-1.4-44 7-80-.2-105 1.4Z" />
        <path d="M120 3.6 125.4 9 120 14.4 114.6 9Z" />
        <circle cx="4.5" cy="8.4" r="2.2" />
        <circle cx="235.5" cy="8.4" r="2.2" />
      </g>
    </svg>
  );
}

/**
 * The signwriter's brush, drawn pointing right with its tip at (0, 7) so the
 * wrapper can rotate it about the tip. The bristles carry wet paint.
 */
export function Brush() {
  return (
    <svg viewBox="0 0 170 14" width="170" height="14" className="nm-brush-svg" aria-hidden="true" focusable="false">
      <path d="M0 7C6 4.6 14 3.2 24 3.2V10.8C14 10.8 6 9.4 0 7Z" fill="#2B2018" />
      <path d="M0 7C4 5.6 8 5 12 4.8V9.2C8 9 4 8.4 0 7Z" fill="var(--nm-paint)" />
      <rect x="23" y="2.6" width="20" height="8.8" rx="1.4" fill="#B8B4AA" />
      <rect x="23" y="3.4" width="20" height="2" fill="#E2DED4" opacity="0.8" />
      <path d="M42 3.2H160C164 3.2 168 5 168 7S164 10.8 160 10.8H42Z" fill="#A3542A" />
      <path d="M42 4.2H158" stroke="#C97A45" strokeWidth="1.2" />
    </svg>
  );
}

/** A short painted dash under headings. */
export function BrushRule({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 72 8" width="72" height="8" className={className} aria-hidden="true" focusable="false">
      <path d="M1 4.6C14 2 40 1.6 71 3.4 46 4.4 22 5.6 3 7.4 1 7.4.2 5.6 1 4.6Z" fill="currentColor" />
    </svg>
  );
}

/** A slotted screw head holding the plate to the pillar. */
export function Screw({ className }: { className?: string }) {
  return (
    <span className={`nm-screw ${className ?? ""}`} aria-hidden="true">
      <i />
    </span>
  );
}
