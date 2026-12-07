import type { CSSProperties } from "react";
import { C, FIELD_R, type Constellation, type FieldStar } from "./model";

/**
 * The planisphere: a printed star chart. Rings (degrees, then months with the
 * evening's date marked), a graticule and the ecliptic, the site's seeded sky,
 * and the initials as a constellation. Pure SVG, rendered the same on server
 * and client; taare.css animates it from the root's data-ta-stage.
 */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const R_DEG = 425;
const R_MONTH = 468;
const R_OUT = 474;

const polar = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return [C + r * Math.sin(a), C - r * Math.cos(a)] as const;
};
const f = (n: number) => n.toFixed(1);

function tickPath(): string {
  let d = "";
  // Degree ring: every 2°, longer every 10°.
  for (let deg = 0; deg < 360; deg += 2) {
    const len = deg % 10 === 0 ? 12 : 5;
    const [x1, y1] = polar(FIELD_R, deg);
    const [x2, y2] = polar(FIELD_R + len, deg);
    d += `M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`;
  }
  // Month ring: a tick every five days, a full line at each month's start.
  let day = 0;
  MONTH_DAYS.forEach((days) => {
    for (let k = 0; k < days; k += 5) {
      const deg = ((day + k) / 365) * 360;
      const [x1, y1] = polar(R_DEG, deg);
      const [x2, y2] = polar(k === 0 ? R_MONTH : R_DEG + 6, deg);
      d += `M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`;
    }
    day += days;
  });
  return d;
}

function graticulePath(): string {
  let d = "";
  for (let deg = 0; deg < 360; deg += 30) {
    const [x1, y1] = polar(56, deg);
    const [x2, y2] = polar(FIELD_R, deg);
    d += `M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`;
  }
  return d;
}

const TICKS = tickPath();
const MONTH_MIDS = MONTHS.map((name, i) => {
  const before = MONTH_DAYS.slice(0, i).reduce((a, b) => a + b, 0);
  return { name, mid: ((before + MONTH_DAYS[i] / 2) / 365) * 360 };
});
const GRATICULE = graticulePath();

export function Chart({
  field,
  constellation,
  dateAngle,
  label,
  clipId,
}: {
  field: FieldStar[];
  constellation: Constellation;
  dateAngle?: number;
  label: string;
  clipId: string;
}) {
  const pointer = dateAngle === undefined ? null : dateAngle;

  return (
    <svg className="ta-chart" viewBox="0 0 1000 1000" role="img" aria-label={label}>
      <defs>
        <clipPath id={clipId}>
          <circle cx={C} cy={C} r={FIELD_R} />
        </clipPath>
      </defs>

      {/* The plate */}
      <circle className="ta-c-disc" cx={C} cy={C} r={R_OUT} />
      <circle className="ta-c-field" cx={C} cy={C} r={FIELD_R} />
      <g className="ta-c-grid">
        <circle cx={C} cy={C} r={133} />
        <circle cx={C} cy={C} r={266} />
        <path d={GRATICULE} />
        <g clipPath={`url(#${clipId})`}>
          <ellipse className="ta-c-ecliptic" cx={C} cy={C} rx={FIELD_R + 30} ry={165} transform={`rotate(-23.4 ${C} ${C})`} />
        </g>
      </g>
      <g className="ta-c-ring">
        <circle cx={C} cy={C} r={FIELD_R} />
        <circle cx={C} cy={C} r={R_DEG} />
        <circle cx={C} cy={C} r={R_MONTH} />
        <circle className="ta-c-ring-out" cx={C} cy={C} r={R_OUT} />
        <path d={TICKS} />
      </g>
      <g className="ta-c-label" aria-hidden="true">
        {MONTH_MIDS.map((m) => (
          <text key={m.name} x={C} y={C - 440} textAnchor="middle" transform={`rotate(${m.mid.toFixed(2)} ${C} ${C})`}>
            {m.name}
          </text>
        ))}
        <text className="ta-c-dec" x={C + 8} y={C - 140}>
          +60°
        </text>
        <text className="ta-c-dec" x={C + 8} y={C - 273}>
          +30°
        </text>
      </g>
      {pointer !== null ? (
        <path
          className="ta-c-pointer"
          d={`M${C} ${C - R_OUT - 3}L${C - 9} ${C - R_OUT - 21}L${C + 9} ${C - R_OUT - 21}Z`}
          transform={`rotate(${pointer.toFixed(2)} ${C} ${C})`}
        />
      ) : null}

      {/* The sky */}
      <g className="ta-c-sky">
        {field.map((s, i) => (
          <circle key={i} className={`ta-fs ta-fs-${s.tone}`} cx={s.x} cy={s.y} r={s.r} style={{ "--d": `${s.d}ms` } as CSSProperties} />
        ))}
      </g>

      {/* The constellation */}
      <g className="ta-c-lines">
        {constellation.segments.map((seg, i) => (
          <g key={i} transform={`translate(${f(seg.x)} ${f(seg.y)}) rotate(${seg.angle.toFixed(2)})`}>
            <rect className="ta-seg" x={0} y={-1.6} width={f(seg.len)} height={3.2} rx={1.6} style={{ "--d": `${seg.d}ms` } as CSSProperties} />
          </g>
        ))}
      </g>
      <g className="ta-c-stars">
        {constellation.stars.map((s, i) =>
          s.hub ? (
            // The CSS transform animates the inner group; the outer one places it.
            <g key={i} transform={`translate(${f(s.x)} ${f(s.y)})`}>
              <g className="ta-hub" style={{ "--d": `${s.d}ms` } as CSSProperties}>
                <path className="ta-hub-spikes" d="M0 -34L2.2 -2.2L34 0L2.2 2.2L0 34L-2.2 2.2L-34 0L-2.2 -2.2Z" />
                <circle className="ta-hub-core" r={s.r} />
              </g>
            </g>
          ) : (
            <circle key={i} className="ta-cs" cx={f(s.x)} cy={f(s.y)} r={s.r.toFixed(2)} style={{ "--d": `${s.d}ms` } as CSSProperties} />
          ),
        )}
      </g>
    </svg>
  );
}
