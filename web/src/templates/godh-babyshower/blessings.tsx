import type { CSSProperties, ReactElement } from "react";

/**
 * The blessings that fill the lap, drawn as a still-life seen from above:
 * a few soft tones per object, light from the top left, no outlines. Their
 * colours are the things' own (a coconut is brown on every silk); only the
 * shadows under them come from CSS. Coordinates are literal so server and
 * browser draw exactly the same markup. Gradients live once in <Paints>.
 */

const P = (name: string) => `url(#gd-p-${name})`;

/** Shared paints. One template renders per page, so fixed ids are safe; the shadow copies reuse them. */
function Paints() {
  const radial = (id: string, cx: number, cy: number, stops: [number, string, number?][]) => (
    <radialGradient id={`gd-p-${id}`} cx={cx} cy={cy} r="0.75" fx={cx} fy={cy}>
      {stops.map(([offset, color, opacity]) => (
        <stop key={offset} offset={offset} stopColor={color} stopOpacity={opacity ?? 1} />
      ))}
    </radialGradient>
  );
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        {radial("coconut", 0.36, 0.3, [
          [0, "#9B6A3A"],
          [0.45, "#6E4524"],
          [1, "#3A2211"],
        ])}
        {radial("pom", 0.34, 0.3, [
          [0, "#D23E4F"],
          [0.5, "#A01B2C"],
          [1, "#5E0B17"],
        ])}
        {radial("mango", 0.62, 0.22, [
          [0, "#F1B443"],
          [0.32, "#D9A93A"],
          [0.58, "#86A63C"],
          [1, "#4B7420"],
        ])}
        {radial("blush", 0.5, 0.5, [
          [0, "#D2452A", 0.75],
          [1, "#D2452A", 0],
        ])}
        {radial("laddoo", 0.32, 0.3, [
          [0, "#F8BC5C"],
          [0.5, "#E5871F"],
          [1, "#B45B14"],
        ])}
        {radial("silver", 0.3, 0.28, [
          [0, "#FAFBFC"],
          [0.45, "#BCC2C8"],
          [1, "#646B72"],
        ])}
        {radial("marigold", 0.38, 0.36, [
          [0, "#FFC75A"],
          [0.5, "#F28C17"],
          [1, "#C9590A"],
        ])}
        {radial("genda", 0.38, 0.36, [
          [0, "#FFE27A"],
          [0.5, "#F5B81C"],
          [1, "#C98A06"],
        ])}
        {radial("box", 0.3, 0.25, [
          [0, "#C02A45"],
          [1, "#7E0F26"],
        ])}
      </defs>
    </svg>
  );
}

function Coconut() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path d="M50 10C73 10 90 31 90 55C90 79 72 95 50 95C28 95 10 79 10 55C10 31 27 10 50 10Z" fill={P("coconut")} />
      <g stroke="#2E1A0B" strokeWidth="1.1" fill="none" strokeLinecap="round" opacity="0.35">
        <path d="M20 62C28 76 41 86 56 90" />
        <path d="M29 51C37 67 51 77 70 82" />
        <path d="M62 31C72 41 79 53 81 68" />
        <path d="M17 45C21 37 27 29 35 23" />
        <path d="M40 88C48 84 62 84 74 76" />
        <path d="M70 22C78 30 84 40 86 50" />
      </g>
      <g stroke="#C9A06A" strokeWidth="0.9" fill="none" strokeLinecap="round" opacity="0.35">
        <path d="M26 34C32 26 40 21 48 19" />
        <path d="M24 44C30 34 40 28 52 26" />
      </g>
      <g strokeLinecap="round">
        <path d="M50 18L42 2M50 18L50 0M50 18L58 2M50 18L37 7M50 18L63 7" stroke="#BE9158" strokeWidth="2.2" />
        <path d="M50 18L46 3M50 18L54 3M50 18L40 10M50 18L60 10" stroke="#8A6030" strokeWidth="1.5" />
      </g>
      {/* A mauli thread tied round it, red and haldi yellow. */}
      <path d="M13 62C34 75 64 76 88 60" stroke="#B80F2A" strokeWidth="4.2" fill="none" strokeLinecap="round" />
      <path d="M13.5 66.5C34 79 64 80 87.5 64.5" stroke="#EDA912" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M14 59C34 71 63 72 87 56.5" stroke="#E2465A" strokeWidth="1" fill="none" strokeLinecap="round" opacity="0.6" />
    </svg>
  );
}

function Mango({ transform }: { transform: string }) {
  return (
    <g transform={transform}>
      <path d="M20 50C20 28 40 16 58 20C78 24 86 44 80 62C74 80 52 86 36 80C26 76 20 64 20 50Z" fill={P("mango")} />
      <ellipse cx="60" cy="30" rx="16" ry="11" fill={P("blush")} />
      <path d="M30 42C33 33 41 27 50 25.5" stroke="#FBE3A0" strokeWidth="2.6" strokeLinecap="round" fill="none" opacity="0.55" />
      <path d="M58 20L62 12" stroke="#5B3A1E" strokeWidth="2.4" strokeLinecap="round" />
    </g>
  );
}

function Mangoes() {
  return (
    <svg viewBox="0 0 120 100" aria-hidden="true">
      <path d="M62 14C76 2 98 2 112 10C98 20 78 22 62 14Z" fill="#2F5A1E" />
      <path d="M62 14C80 10 96 9 112 10" stroke="#5C8E36" strokeWidth="1.1" fill="none" />
      <Mango transform="translate(30 6) rotate(18 50 50)" />
      <Mango transform="translate(-6 10) rotate(-24 50 50)" />
    </svg>
  );
}

function Pomegranate() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="53" r="40" fill={P("pom")} />
      <path d="M24 40C30 28 42 21 55 21" stroke="#F07A88" strokeWidth="3.5" strokeLinecap="round" fill="none" opacity="0.45" />
      <path d="M56 35L59.5 43L67 41L62.5 47.5L69 52.5L60.5 52.5L58.5 60L54 53.5L47 56.5L50 49L44 45L52 44Z" fill="#5A0A15" />
      <path d="M56 38L58.4 44L52.6 45Z" fill="#8E1A28" />
      <circle cx="56.5" cy="48" r="3" fill="#360610" />
    </svg>
  );
}

const LADDOOS: [number, number][] = [
  [27, 27],
  [50, 27],
  [73, 27],
  [27, 50],
  [50, 50],
  [73, 50],
  [27, 73],
  [50, 73],
  [73, 73],
];

function Mithai() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <rect x="5" y="5" width="90" height="90" rx="4" fill={P("box")} />
      <rect x="6.5" y="6.5" width="87" height="87" rx="3" fill="none" stroke="#E2B04A" strokeWidth="1.4" />
      <rect x="12" y="12" width="76" height="76" rx="2" fill="#C9A24E" />
      <rect x="12" y="12" width="76" height="5" fill="#94722A" opacity="0.6" />
      <rect x="12" y="12" width="5" height="76" fill="#94722A" opacity="0.4" />
      {LADDOOS.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="11" fill="#F2E4C2" />
          <circle cx={x + 1.6} cy={y + 1.8} r="9" fill="#9E7A3E" opacity="0.35" />
          <circle cx={x} cy={y} r="9.4" fill={P("laddoo")} />
          <circle cx={x + 3} cy={y + 2} r="0.9" fill="#A44F10" />
          <circle cx={x - 1} cy={y + 4.4} r="0.9" fill="#A44F10" />
          <circle cx={x + 4.6} cy={y - 2.5} r="0.8" fill="#A44F10" />
          <circle cx={x - 4} cy={y + 1} r="0.8" fill="#A44F10" />
          <circle cx={x - 2.6} cy={y - 3.6} r="0.9" fill="#FFE0A0" />
        </g>
      ))}
    </svg>
  );
}

const MARIGOLDS: [number, number][] = [
  [50, 19],
  [66.8, 23.9],
  [78.2, 37.1],
  [80.7, 54.4],
  [73.4, 70.3],
  [58.7, 79.7],
  [41.3, 79.7],
  [26.6, 70.3],
  [19.3, 54.4],
  [21.8, 37.1],
  [33.2, 23.9],
];
const JASMINE: [number, number, number][] = [
  [65.3, 54.7, 107],
  [59.6, 62.8, 143],
  [50.2, 66, 179],
  [40.8, 63.1, 215],
  [34.9, 55.2, 251],
  [34.7, 45.3, 287],
  [40.4, 37.2, 323],
  [49.8, 34, 359],
  [59.2, 36.9, 35],
  [65.1, 44.8, 71],
];

function Flowers() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="31" fill="none" stroke="#3F6B23" strokeWidth="1.6" />
      {MARIGOLDS.map(([x, y], i) => {
        const yellow = i % 4 === 2;
        return (
          <g key={`m${i}`}>
            <circle cx={x} cy={y} r="9.6" fill={P(yellow ? "genda" : "marigold")} />
            <circle cx={x} cy={y} r="7" fill="none" stroke={yellow ? "#B97C05" : "#B24A06"} strokeWidth="1" strokeDasharray="1.6 1.4" opacity="0.5" />
            <circle cx={x} cy={y} r="4" fill="none" stroke={yellow ? "#B97C05" : "#B24A06"} strokeWidth="0.9" strokeDasharray="1.2 1.2" opacity="0.45" />
          </g>
        );
      })}
      {JASMINE.map(([x, y, r], i) => (
        <g key={`j${i}`} transform={`rotate(${r} ${x} ${y})`}>
          <ellipse cx={x} cy={y} rx="2.6" ry="4.6" fill="#DDD3BA" />
          <ellipse cx={x - 0.5} cy={y - 0.6} rx="1.8" ry="3.6" fill="#FFFBF0" />
        </g>
      ))}
      <path d="M86 84C90 80 96 82 95 88C92 92 86 90 86 84Z" fill="#A8102C" />
      <path d="M8 88C10 82 17 82 18 88C15 93 10 93 8 88Z" fill="#E07A12" />
    </svg>
  );
}

function Rattle() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      {/* A red silk thread tied at the neck. */}
      <path d="M57 55C62 62 60 72 54 78M59 54C66 59 68 68 66 76" stroke="#B3122E" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M54 59L84 89" stroke="#646B72" strokeWidth="9" strokeLinecap="round" />
      <path d="M53 58L83 88" stroke="#C9CED3" strokeWidth="3" strokeLinecap="round" transform="translate(-1.2 -1.2)" />
      <path d="M64 72.5L72.5 64M71 79L79 71" stroke="#4F565C" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="91" cy="93" r="6" fill="none" stroke="#7D848B" strokeWidth="2.6" />
      <circle cx="56" cy="56" r="7" fill={P("silver")} />
      <circle cx="38" cy="38" r="28" fill={P("silver")} />
      <g stroke="#6A7178" strokeWidth="1.3" fill="none" opacity="0.7">
        <circle cx="38" cy="38" r="20" />
        <path d="M12 44Q38 24 64 32" />
        <path d="M14 30Q38 50 62 46" />
        <path d="M30 11Q24 38 44 65" />
        <path d="M46 11Q54 38 32 65" />
      </g>
      <g fill="#6A7178" opacity="0.8">
        <circle cx="38" cy="18" r="1.3" />
        <circle cx="58" cy="38" r="1.3" />
        <circle cx="38" cy="58" r="1.3" />
        <circle cx="18" cy="38" r="1.3" />
      </g>
      {(
        [
          [66, 50],
          [50, 66],
          [68, 64],
        ] as [number, number][]
      ).map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="5" fill={P("silver")} />
          <path d={`M${x - 2.6} ${y + 1.2}h5.2`} stroke="#41474D" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
}

interface Blessing {
  key: string;
  /** Left and top as a share of the lap (width 100, height 90 units). */
  x: number;
  y: number;
  /** Width as a share of the lap's width. */
  w: number;
  /** Final resting angle. */
  r: number;
  /** Drift while falling, so each one lands from a slightly different direction. */
  dx: number;
  draw: () => ReactElement;
}

/** In the order they are given: coconut first, as tradition has it; the rattle, for the baby, last. */
const BLESSINGS: Blessing[] = [
  { key: "coconut", x: 34, y: 18, w: 31, r: -24, dx: -6, draw: Coconut },
  { key: "mangoes", x: 6, y: 45, w: 37, r: 10, dx: 8, draw: Mangoes },
  { key: "pomegranate", x: 66, y: 14, w: 24, r: 0, dx: -10, draw: Pomegranate },
  { key: "mithai", x: 55, y: 44, w: 33, r: 9, dx: 6, draw: Mithai },
  { key: "flowers", x: 6, y: 8, w: 34, r: 14, dx: 10, draw: Flowers },
  { key: "rattle", x: 35, y: 52, w: 27, r: -6, dx: -8, draw: Rattle },
];

/** The lap: the pallu's hollow and the blessings in it. godh.css drops them in order while the stage is "filling". */
export function Lap() {
  return (
    <div className="gd-lap" aria-hidden="true">
      <Paints />
      <span className="gd-hollow" />
      {BLESSINGS.map((b, i) => (
        <div
          key={b.key}
          className="gd-item"
          style={
            {
              left: `${b.x}%`,
              top: `${(b.y / 90) * 100}%`,
              width: `${b.w}%`,
              "--i": i,
              "--r": `${b.r}deg`,
              "--dx": `${b.dx}%`,
            } as CSSProperties
          }
        >
          {/* The same drawing, darkened and blurred: a shadow that keeps each object's shape. */}
          <span className="gd-shadow">{b.draw()}</span>
          <span className="gd-obj">{b.draw()}</span>
        </div>
      ))}
    </div>
  );
}
