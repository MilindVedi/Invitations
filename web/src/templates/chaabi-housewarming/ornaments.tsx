/**
 * The drawn objects: an old Indian brass padlock on an iron hasp, its key and
 * split ring, and two quiet marks for the page (a key-bit rule and a small
 * key). Pure SVG, coloured from the palette's CSS variables; they render the
 * same on server and client. Gradient ids are fixed: the lock is drawn once
 * per page.
 *
 * Lock coordinates: a 200 × 290 box. The hasp hangs at the top (y 0–60), the
 * shackle's crown sits at y 78, the body runs y 142–274 and the key enters
 * the boss under it at y 286. chaabi.css places the key rig to match.
 */

const metalStops = (
  <>
    <stop offset="0" style={{ stopColor: "var(--ck-m3)" }} />
    <stop offset="0.22" style={{ stopColor: "var(--ck-m2)" }} />
    <stop offset="0.42" style={{ stopColor: "var(--ck-m1)" }} />
    <stop offset="0.68" style={{ stopColor: "var(--ck-m2)" }} />
    <stop offset="1" style={{ stopColor: "var(--ck-m3)" }} />
  </>
);

/** The iron hasp plate and the back of its loop: behind everything. */
export function Hasp({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 290" className={className} aria-hidden="true">
      <rect x="84" y="-8" width="32" height="54" rx="5" fill="#2b2a28" opacity="0.92" />
      <rect x="84" y="-8" width="32" height="54" rx="5" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" />
      <circle cx="100" cy="8" r="3.6" fill="#55524d" />
      <circle cx="100" cy="30" r="3.6" fill="#55524d" />
      {/* back half of the loop */}
      <path d="M100 40 C 86 40 86 92 100 92" fill="none" stroke="#2f2d2a" strokeWidth="7" strokeLinecap="round" />
    </svg>
  );
}

/** The front half of the hasp loop: drawn over the shackle so the two read as linked. */
export function HaspFront({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 290" className={className} aria-hidden="true">
      <path d="M100 40 C 114 40 114 92 100 92" fill="none" stroke="#3a3834" strokeWidth="7" strokeLinecap="round" />
      <path d="M103 44 C 110 48 110 84 103 88" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/**
 * The shackle. The left leg runs deep into the body; the right leg is short,
 * so when the shackle springs up its free end shows above the body.
 */
export function Shackle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 290" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="ck-shackle-g" x1="0" y1="0" x2="1" y2="0">
          {metalStops}
        </linearGradient>
      </defs>
      <path d="M64 196 V 114 A 36 36 0 0 1 136 114 V 150" fill="none" stroke="var(--ck-m4)" strokeWidth="19" strokeLinecap="round" />
      <path d="M64 196 V 114 A 36 36 0 0 1 136 114 V 150" fill="none" stroke="url(#ck-shackle-g)" strokeWidth="15" strokeLinecap="round" />
      <path d="M60 180 V 114 A 40 40 0 0 1 84 80" fill="none" stroke="var(--ck-m1)" strokeOpacity="0.55" strokeWidth="2.2" strokeLinecap="round" />
      {/* the notch the bolt catches: hidden in the body until the shackle springs */}
      <rect x="129" y="143" width="14" height="4" fill="var(--ck-m4)" opacity="0.75" />
    </svg>
  );
}

/** The lock body with its raised rim, engraved rosette, rivets and the keyway boss underneath. */
export function LockBody({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 290" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="ck-body-g" x1="0" y1="0" x2="1" y2="0">
          {metalStops}
        </linearGradient>
        <linearGradient id="ck-body-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="0.25" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.8" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.22" />
        </linearGradient>
      </defs>
      {/* keyway boss */}
      <rect x="84" y="262" width="32" height="26" rx="6" fill="var(--ck-m4)" />
      <rect x="86" y="262" width="28" height="23" rx="5" fill="url(#ck-body-g)" />
      <rect x="86" y="279" width="28" height="6" rx="3" fill="var(--ck-m3)" />
      <ellipse cx="100" cy="285" rx="9" ry="2.4" fill="var(--ck-m4)" />
      {/* body */}
      <path
        d="M28 158 C28 147 36 142 48 142 H152 C164 142 172 147 172 158 V244 C172 262 158 274 140 274 H60 C42 274 28 262 28 244 Z"
        fill="var(--ck-m4)"
      />
      <path
        d="M31 159 C31 149 38 145 48 145 H152 C162 145 169 149 169 159 V243 C169 260 156 271 140 271 H60 C44 271 31 260 31 243 Z"
        fill="url(#ck-body-g)"
      />
      <path
        d="M31 159 C31 149 38 145 48 145 H152 C162 145 169 149 169 159 V243 C169 260 156 271 140 271 H60 C44 271 31 260 31 243 Z"
        fill="url(#ck-body-shade)"
      />
      {/* raised rim */}
      <path
        d="M42 164 C42 158 46 155 52 155 H148 C154 155 158 158 158 164 V240 C158 252 150 260 138 260 H62 C50 260 42 252 42 240 Z"
        fill="none"
        stroke="var(--ck-m3)"
        strokeWidth="2"
      />
      <path
        d="M44 165 C44 160 47 157 52 157 H148 C153 157 156 160 156 165"
        fill="none"
        stroke="var(--ck-m1)"
        strokeOpacity="0.8"
        strokeWidth="1.4"
      />
      {/* engraved rosette: eight pointed petals inside a ring of punched dots */}
      <g transform="translate(100 210)" fill="none" stroke="var(--ck-m3)" strokeWidth="1.6" strokeLinejoin="round">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <path key={a} d="M0 -6 C 6 -11 6 -17 0 -23 C -6 -17 -6 -11 0 -6 Z" transform={`rotate(${a})`} />
        ))}
        {[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((a) => (
          <circle key={a} cx="0" cy="-17" r="1.6" fill="var(--ck-m3)" stroke="none" transform={`rotate(${a})`} />
        ))}
        <circle r="4.5" fill="var(--ck-m3)" stroke="none" />
        <circle r="30" strokeDasharray="0.1 4.4" strokeLinecap="round" strokeWidth="2.4" />
      </g>
      {/* rivets */}
      {[
        [56, 178],
        [144, 178],
        [56, 242],
        [144, 242],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="4.6" fill="var(--ck-m3)" />
          <circle cx={x - 1.2} cy={y - 1.2} r="2.2" fill="var(--ck-m1)" />
        </g>
      ))}
    </svg>
  );
}

/**
 * The key, bit up (it enters the lock from below), on a 60 × 170 box. The bow
 * has a hole at (30, 146) that the split ring passes through.
 */
export function Key({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 170" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="ck-key-g" x1="0" y1="0" x2="1" y2="0">
          {metalStops}
        </linearGradient>
      </defs>
      <g stroke="var(--ck-m4)" strokeWidth="1.6" strokeLinejoin="round">
        {/* bit: two wards cut into the flag */}
        <path d="M34 4 H52 V14 H46 V20 H52 V27 H47 V33 H52 V40 H34 Z" fill="url(#ck-key-g)" />
        {/* shank */}
        <rect x="25" y="1" width="10" height="116" rx="3" fill="url(#ck-key-g)" />
        {/* collar */}
        <rect x="20" y="110" width="20" height="8" rx="2.5" fill="url(#ck-key-g)" />
        {/* bow */}
        <path
          fillRule="evenodd"
          d="M30 118 C46 118 54 130 54 144 C54 158 44 168 30 168 C16 168 6 158 6 144 C6 130 14 118 30 118 Z M30 137 C26 137 23 141 23 146 C23 151 26 154 30 154 C34 154 37 151 37 146 C37 141 34 137 30 137 Z"
          fill="url(#ck-key-g)"
        />
      </g>
      <path d="M12 140 C14 128 22 123 30 122" fill="none" stroke="var(--ck-m1)" strokeOpacity="0.85" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M27.5 6 V108" stroke="var(--ck-m1)" strokeOpacity="0.7" strokeWidth="1.4" />
    </svg>
  );
}

/** The split ring: one and a half turns of steel wire, on a 40 × 40 box. */
export function SplitRing({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <circle cx="20" cy="20" r="16" fill="none" stroke="var(--ck-m4)" strokeWidth="4.6" />
      <circle cx="20" cy="20" r="16" fill="none" stroke="var(--ck-m2)" strokeWidth="2.6" />
      <path d="M8 12 A 16 16 0 0 1 26 5" fill="none" stroke="var(--ck-m1)" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M33 29 A 16 16 0 0 1 22 36" fill="none" stroke="var(--ck-m4)" strokeWidth="1" />
    </svg>
  );
}

/** A house punched into the tag in dots, the way a key-cutter marks a blank. */
export function PunchedHouse({ className }: { className?: string }) {
  const dots: [number, number][] = [];
  // roof
  for (let i = 0; i <= 6; i++) dots.push([4 + i * 4, 18 - i * 2.4]);
  for (let i = 1; i <= 6; i++) dots.push([28 + i * 4, 3.6 + i * 2.4]);
  // walls and floor
  for (let i = 1; i <= 4; i++) dots.push([8, 16 + i * 4]);
  for (let i = 1; i <= 4; i++) dots.push([48, 16 + i * 4]);
  for (let i = 0; i <= 10; i++) dots.push([8 + i * 4, 34]);
  // door
  for (let i = 0; i <= 2; i++) dots.push([25, 22 + i * 4], [31, 22 + i * 4]);
  dots.push([28, 21]);
  return (
    <svg viewBox="0 0 56 38" className={className} aria-hidden="true">
      {dots.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y + 0.5} r="1.35" fill="#fff" opacity="0.4" />
          <circle cx={x} cy={y} r="1.35" fill="currentColor" />
        </g>
      ))}
    </svg>
  );
}

/** Heading rule: the profile of a key's bit, wards and all, in one stroke. */
export function BitRule({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 72 12" className={className} aria-hidden="true">
      <path
        d="M1 6 H30 V2 H36 V6 H42 V10 H48 V6 H58 V2 H64 V6 H71"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** A small key lying on its side, for the closing. */
export function SmallKey({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 44" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="ck-small-key" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--ck-m1)" }} />
          <stop offset="0.55" style={{ stopColor: "var(--ck-m2)" }} />
          <stop offset="1" style={{ stopColor: "var(--ck-m3)" }} />
        </linearGradient>
      </defs>
      <g stroke="var(--ck-m4)" strokeWidth="1.4" strokeLinejoin="round" fill="url(#ck-small-key)">
        <path
          fillRule="evenodd"
          d="M24 4 C36 4 42 12 42 22 C42 32 36 40 24 40 C12 40 4 32 4 22 C4 12 12 4 24 4 Z M17 22 C17 26 20 29 24 29 C28 29 30 26 30 22 C30 18 28 15 24 15 C20 15 17 18 17 22 Z"
        />
        <rect x="40" y="18.5" width="70" height="7" rx="2.5" />
        <path d="M92 25 V36 H98 V31 H103 V36 H112 V25 Z" />
      </g>
    </svg>
  );
}
