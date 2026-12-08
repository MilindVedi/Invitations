import type { CSSProperties } from "react";
import { COPY, ROOM_LABELS } from "./config";
import { COMPASS, DETAIL_AT, DOORS, GUIDES, ROOMS, SLIDERS, VIEW, WALLS, WINDOWS, floodRadius, roomOf, type RoomKey } from "./geometry";

/**
 * The floor plan, as SVG. Layers bottom to top: construction lines, the
 * floods of colour, what makes it a home (rug, bedspread, plants, rangoli),
 * furniture, walls, openings, sizes and labels, the diya, the compass.
 * Everything is drawn in its final state; naksha.css animates it in from
 * there while the root is in the "drawing" stage.
 */

const t = (seconds: number) => ({ "--d": seconds.toFixed(2) }) as CSSProperties;
const lifeAt = (room: RoomKey) => roomOf(room).d + 0.4;

export function Plan() {
  return (
    <svg className="nk-plan" viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} role="img" aria-label={COPY.planLabel}>
      <defs>
        {ROOMS.map((room) => {
          const [x1, y1, x2, y2] = room.rect;
          return (
            <clipPath key={room.key} id={`nk-room-${room.key}`}>
              <rect x={x1} y={y1} width={x2 - x1} height={y2 - y1} />
            </clipPath>
          );
        })}
        <radialGradient id="nk-glow">
          <stop offset="0" style={{ stopColor: "var(--nk-flame)", stopOpacity: 0.55 }} />
          <stop offset="1" style={{ stopColor: "var(--nk-flame)", stopOpacity: 0 }} />
        </radialGradient>
      </defs>

      <g className="nk-guides" aria-hidden="true">
        {GUIDES.map((g, i) => (
          <line key={i} className={`nk-guide ${g.x1 === g.x2 ? "nk-ay" : "nk-ax"}`} x1={g.x1} y1={g.y1} x2={g.x2} y2={g.y2} style={{ ...t(g.d), transformOrigin: `${g.x1}px ${g.y1}px` }} />
        ))}
      </g>

      <g aria-hidden="true">
        {ROOMS.map((room) => (
          <g key={room.key} clipPath={`url(#nk-room-${room.key})`}>
            <circle
              className="nk-flood"
              cx={room.origin[0]}
              cy={room.origin[1]}
              r={floodRadius(room)}
              style={{ ...t(room.d), fill: `var(--nk-room-${room.key})`, transformOrigin: `${room.origin[0]}px ${room.origin[1]}px` }}
            />
          </g>
        ))}
      </g>

      <g aria-hidden="true">
        <g className="nk-life" style={t(lifeAt("living"))}>
          <rect x={128} y={198} width={136} height={72} style={{ fill: "var(--nk-rug)" }} />
          <rect className="nk-rug-line" x={133} y={203} width={126} height={62} />
          <path className="nk-rug-line" d="M196 214 L226 234 L196 254 L166 234 Z M196 224 L211 234 L196 244 L181 234 Z" />
        </g>
        <rect className="nk-life" x={60} y={46} width={60} height={46} style={{ ...t(lifeAt("bed")), fill: "var(--nk-bedspread)" }} />
        <g className="nk-life" style={t(lifeAt("foyer"))}>
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return <circle key={i} cx={(60 + Math.cos(a) * 7.5).toFixed(2)} cy={(266 + Math.sin(a) * 7.5).toFixed(2)} r={1.6} style={{ fill: "var(--nk-accent)" }} />;
          })}
          <circle cx={60} cy={266} r={3} style={{ fill: "var(--nk-flame)" }} />
        </g>
        <Plant x={366} y={157} at={lifeAt("living")} />
        <Plant x={364} y={284} at={lifeAt("living") + 0.1} />
        <Plant x={238} y={324} at={lifeAt("balcony")} />
        <Plant x={256} y={327} at={lifeAt("balcony") + 0.08} small />
        <Plant x={364} y={324} at={lifeAt("balcony") + 0.14} />
      </g>

      <g className="nk-detail nk-furniture" style={t(DETAIL_AT)} aria-hidden="true">
        {/* Bedroom: bed with two pillows. */}
        <rect x={60} y={26} width={60} height={66} />
        <rect x={64} y={30} width={24} height={12} rx={2} />
        <rect x={92} y={30} width={24} height={12} rx={2} />
        <line x1={60} y1={46} x2={120} y2={46} />
        {/* Bath: basin and WC. */}
        <rect x={166} y={26} width={16} height={12} rx={2} />
        <ellipse cx={210} cy={42} rx={6} ry={8} />
        <rect x={203} y={25} width={14} height={7} />
        {/* Kitchen: counter, hob, sink. */}
        <path d="M229 44 H356 V120 H376" />
        <circle cx={248} cy={34} r={5} />
        <circle cx={266} cy={34} r={5} />
        <rect x={293} y={27} width={26} height={13} rx={2} />
        {/* Pooja: the mandir shelf. */}
        <rect x={36} y={146} width={48} height={8} />
        {/* Living: sofa, coffee table, dining table and chairs. */}
        <rect x={140} y={278} width={100} height={16} rx={2} />
        <path d="M144 289 H236 M173 278 V289 M207 278 V289" />
        <rect x={172} y={221} width={48} height={26} rx={2} />
        <circle cx={322} cy={212} r={17} />
        <rect x={316} y={187} width={12} height={6} rx={1.5} />
        <rect x={316} y={231} width={12} height={6} rx={1.5} />
        <rect x={297} y={206} width={6} height={12} rx={1.5} />
        <rect x={341} y={206} width={6} height={12} rx={1.5} />
        {/* Balcony railing. */}
        <path d="M220 303 V346 H380 V303 M224 303 V342 H376 V303" />
      </g>

      <g className="nk-walls" aria-hidden="true">
        {WALLS.map((w, i) => (
          <rect
            key={i}
            className={`nk-wall ${w.axis === "x" ? "nk-ax" : "nk-ay"}`}
            x={Math.min(w.x1, w.x2) - w.t / 2}
            y={Math.min(w.y1, w.y2) - w.t / 2}
            width={Math.abs(w.x2 - w.x1) + w.t}
            height={Math.abs(w.y2 - w.y1) + w.t}
            style={{ ...t(w.d), "--dur": `${w.dur}s`, transformOrigin: `${w.x1}px ${w.y1}px` } as CSSProperties}
          />
        ))}
      </g>

      <g className="nk-openings" aria-hidden="true">
        {WINDOWS.map((w, i) => {
          const horizontal = w.y1 === w.y2;
          const o = 3.5;
          const dx = horizontal ? 0 : o;
          const dy = horizontal ? o : 0;
          return (
            <g key={i} className={`nk-window ${horizontal ? "nk-ax" : "nk-ay"}`} style={{ ...t(w.d), transformOrigin: `${w.x1}px ${w.y1}px` }}>
              <line x1={w.x1 - dx} y1={w.y1 - dy} x2={w.x2 - dx} y2={w.y2 - dy} />
              <line x1={w.x1} y1={w.y1} x2={w.x2} y2={w.y2} />
              <line x1={w.x1 + dx} y1={w.y1 + dy} x2={w.x2 + dx} y2={w.y2 + dy} />
            </g>
          );
        })}
        {DOORS.map((door) => {
          const r = Math.hypot(door.open[0] - door.hinge[0], door.open[1] - door.hinge[1]);
          return (
            <g key={door.id}>
              <path
                className="nk-arc"
                d={`M${door.shut[0]} ${door.shut[1]} A${r} ${r} 0 0 ${door.sweep} ${door.open[0]} ${door.open[1]}`}
                style={t(door.d + 0.12)}
              />
              <line
                className="nk-leaf"
                x1={door.hinge[0]}
                y1={door.hinge[1]}
                x2={door.open[0]}
                y2={door.open[1]}
                style={{ ...t(door.d), "--from": `${door.from}deg`, transformOrigin: `${door.hinge[0]}px ${door.hinge[1]}px` } as CSSProperties}
              />
            </g>
          );
        })}
        <rect className="nk-slider nk-slider-a" x={SLIDERS.a[0]} y={SLIDERS.y - 3} width={SLIDERS.a[1] - SLIDERS.a[0]} height={2.5} style={t(SLIDERS.d)} />
        <rect className="nk-slider nk-slider-b" x={SLIDERS.b[0]} y={SLIDERS.y + 0.5} width={SLIDERS.b[1] - SLIDERS.b[0]} height={2.5} style={t(SLIDERS.d)} />
      </g>

      <g className="nk-detail nk-dims" style={t(DETAIL_AT - 0.1)} aria-hidden="true">
        <path d="M20 4 H380 M20 1 V7 M160 1 V7 M225 1 V7 M380 1 V7 M17 7 L23 1 M157 7 L163 1 M222 7 L228 1 M377 7 L383 1" />
        <path d="M4 20 V300 M1 20 H7 M1 140 H7 M1 220 H7 M1 300 H7 M1 23 L7 17 M1 143 L7 137 M1 223 L7 217 M1 303 L7 297" />
        <text x={90} y={-1.5} textAnchor="middle">
          14′0″
        </text>
        <text x={192.5} y={-1.5} textAnchor="middle">
          6′6″
        </text>
        <text x={302.5} y={-1.5} textAnchor="middle">
          15′6″
        </text>
        <text transform="translate(-1.5 80) rotate(-90)" textAnchor="middle">
          12′0″
        </text>
        <text transform="translate(-1.5 180) rotate(-90)" textAnchor="middle">
          8′0″
        </text>
        <text transform="translate(-1.5 260) rotate(-90)" textAnchor="middle">
          8′0″
        </text>
      </g>

      <g className="nk-detail nk-labels" style={t(DETAIL_AT + 0.1)} aria-hidden="true">
        {ROOMS.map((room) => (
          <g key={room.key}>
            <text className="nk-room" x={room.label[0]} y={room.label[1]} textAnchor="middle">
              {ROOM_LABELS[room.key]}
            </text>
            <text className="nk-size" x={room.label[0]} y={room.label[1] + 10.5} textAnchor="middle">
              {room.size}
            </text>
          </g>
        ))}
      </g>

      <g className="nk-life" style={t(lifeAt("pooja"))} aria-hidden="true">
        <circle cx={60} cy={164} r={14} fill="url(#nk-glow)" />
        <path d="M49 170 Q60 181 71 170 Z" style={{ fill: "var(--nk-accent)" }} />
        <path className="nk-flame" d="M60 156 C64.5 162 64.5 167 60 169 C55.5 167 55.5 162 60 156 Z" style={{ fill: "var(--nk-flame)" }} />
      </g>

      <g className="nk-compass" style={{ ...t(COMPASS.d), transformOrigin: `${COMPASS.cx}px ${COMPASS.cy}px` }} aria-hidden="true">
        <Compass />
      </g>
    </svg>
  );
}

function Plant({ x, y, at, small = false }: { x: number; y: number; at: number; small?: boolean }) {
  const s = small ? 0.75 : 1;
  return (
    <g className="nk-life nk-plant" style={{ ...t(at), transformOrigin: `${x}px ${y}px` }}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx={x} cy={y - 6 * s} rx={2.6 * s} ry={6 * s} transform={`rotate(${a + 18} ${x} ${y})`} style={{ fill: "var(--nk-leaf)" }} />
      ))}
      <circle cx={x} cy={y} r={3.2 * s} className="nk-pot" />
    </g>
  );
}

/** A vastu compass rose: sixteen points, north marked. */
function Compass() {
  const { cx, cy, r } = COMPASS;
  const point = (deg: number, len: number): [number, number] => {
    const a = ((deg - 90) * Math.PI) / 180;
    return [cx + Math.cos(a) * len, cy + Math.sin(a) * len];
  };
  const fmt = ([x, y]: [number, number]) => `${x.toFixed(2)},${y.toFixed(2)}`;
  const star = Array.from({ length: 16 }, (_, i) => point(i * 22.5, i % 4 === 0 ? r : i % 2 === 0 ? r * 0.55 : r * 0.2))
    .map(fmt)
    .join(" ");
  const north = [point(0, r), point(-22.5, r * 0.2), [cx, cy] as [number, number], point(22.5, r * 0.2)].map(fmt).join(" ");
  return (
    <>
      <circle className="nk-compass-ring" cx={cx} cy={cy} r={r + 3} />
      <circle className="nk-compass-ring nk-dash" cx={cx} cy={cy} r={r * 0.72} />
      <polygon className="nk-compass-star" points={star} />
      <polygon points={north} style={{ fill: "var(--nk-accent)" }} />
      <text className="nk-north" x={cx} y={cy - r - 6} textAnchor="middle">
        {COPY.north}
      </text>
    </>
  );
}
