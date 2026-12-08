/**
 * The naksha itself: one modest 1BHK-and-pooja plan in drawing units (the
 * SVG's viewBox). Every guest sees the same plan — it is a drawing of "a
 * home", not of theirs — so it lives here as data and plan.tsx only draws it.
 *
 * Timing: the drawing is published on the root as data-nk-stage. Every piece
 * carries its own start time in seconds (--d); naksha.css runs it only in the
 * "drawing" stage, multiplied by --nk-pace.
 */

export type Wall = { x1: number; y1: number; x2: number; y2: number; t: number };

export const VIEW = { x: -12, y: -16, w: 424, h: 396 } as const;

const OUTER = 7;
const INNER = 4;

/** In the order the pen goes: round the outside clockwise, then the partitions. */
const WALL_LINES: Wall[] = [
  { x1: 20, y1: 20, x2: 55, y2: 20, t: OUTER },
  { x1: 115, y1: 20, x2: 270, y2: 20, t: OUTER },
  { x1: 340, y1: 20, x2: 380, y2: 20, t: OUTER },
  { x1: 380, y1: 20, x2: 380, y2: 180, t: OUTER },
  { x1: 380, y1: 250, x2: 380, y2: 300, t: OUTER },
  { x1: 380, y1: 300, x2: 350, y2: 300, t: OUTER },
  { x1: 250, y1: 300, x2: 85, y2: 300, t: OUTER },
  { x1: 35, y1: 300, x2: 20, y2: 300, t: OUTER },
  { x1: 20, y1: 300, x2: 20, y2: 100, t: OUTER },
  { x1: 20, y1: 50, x2: 20, y2: 20, t: OUTER },
  { x1: 20, y1: 140, x2: 120, y2: 140, t: INNER },
  { x1: 150, y1: 140, x2: 175, y2: 140, t: INNER },
  { x1: 200, y1: 140, x2: 260, y2: 140, t: INNER },
  { x1: 330, y1: 140, x2: 380, y2: 140, t: INNER },
  { x1: 160, y1: 20, x2: 160, y2: 140, t: INNER },
  { x1: 225, y1: 20, x2: 225, y2: 140, t: INNER },
  { x1: 100, y1: 140, x2: 100, y2: 160, t: INNER },
  { x1: 100, y1: 190, x2: 100, y2: 220, t: INNER },
  { x1: 20, y1: 220, x2: 100, y2: 220, t: INNER },
];

/** When the pen starts on the walls, and how fast it travels (drawing units a second). */
const WALLS_FROM = 0.35;
const PEN_SPEED = 1150;

export interface TimedWall extends Wall {
  /** Start, seconds. */
  d: number;
  /** Duration, seconds. */
  dur: number;
  axis: "x" | "y";
}

export const WALLS: TimedWall[] = (() => {
  let at = WALLS_FROM;
  return WALL_LINES.map((w) => {
    const len = Math.abs(w.x2 - w.x1) + Math.abs(w.y2 - w.y1);
    const dur = Math.max(0.14, len / PEN_SPEED);
    const timed: TimedWall = { ...w, d: Number(at.toFixed(3)), dur: Number(dur.toFixed(3)), axis: w.y1 === w.y2 ? "x" : "y" };
    // The next stroke starts a little before this one ends: a quick hand, not a plotter.
    at += dur * 0.78;
    return timed;
  });
})();

export const WALLS_END = WALLS[WALLS.length - 1].d + WALLS[WALLS.length - 1].dur;

/** Faint construction lines along every wall axis, drawn first. */
export const GUIDES: { x1: number; y1: number; x2: number; y2: number; d: number }[] = [
  ...[20, 100, 160, 225, 380].map((x, i) => ({ x1: x, y1: -8, x2: x, y2: 372, d: 0.04 * i })),
  ...[20, 140, 220, 300].map((y, i) => ({ x1: -6, y1: y, x2: 410, y2: y, d: 0.1 + 0.05 * i })),
];

/** Openings in the outer walls, glazed: drawn as three fine lines across the wall. */
export const WINDOWS: { x1: number; y1: number; x2: number; y2: number; d: number }[] = [
  { x1: 55, y1: 20, x2: 115, y2: 20, d: 1.45 },
  { x1: 270, y1: 20, x2: 340, y2: 20, d: 1.55 },
  { x1: 380, y1: 180, x2: 380, y2: 250, d: 1.65 },
  { x1: 20, y1: 50, x2: 20, y2: 100, d: 1.75 },
];

/**
 * Hinged doors, drawn open. `from` is the angle (deg) the leaf starts at —
 * lying shut across its opening — before it swings to where it is drawn.
 */
export interface Door {
  id: string;
  hinge: [number, number];
  open: [number, number];
  shut: [number, number];
  from: number;
  /** SVG arc sweep flag from the shut end to the open end. */
  sweep: 0 | 1;
  d: number;
}

export const DOORS: Door[] = [
  { id: "main-l", hinge: [35, 300], open: [35, 275], shut: [60, 300], from: 90, sweep: 0, d: 1.8 },
  { id: "main-r", hinge: [85, 300], open: [85, 275], shut: [60, 300], from: -90, sweep: 1, d: 1.86 },
  { id: "pooja", hinge: [100, 160], open: [130, 160], shut: [100, 190], from: 90, sweep: 0, d: 1.96 },
  { id: "bed", hinge: [150, 140], open: [150, 110], shut: [120, 140], from: -90, sweep: 1, d: 2.06 },
  { id: "bath", hinge: [175, 140], open: [175, 115], shut: [200, 140], from: 90, sweep: 0, d: 2.14 },
];

/** The balcony's two sliding panels. */
export const SLIDERS = { y: 300, a: [250, 305] as const, b: [295, 350] as const, d: 2.0 };

export type RoomKey = "foyer" | "pooja" | "living" | "kitchen" | "bed" | "bath" | "balcony";

export interface Room {
  key: RoomKey;
  rect: [number, number, number, number];
  /** Where the colour comes in from: the room's doorway. */
  origin: [number, number];
  label: [number, number];
  /** Drawn size, feet and inches — part of the drawing, not a measurement anyone needs. */
  size: string;
  /** Flood start, seconds. */
  d: number;
}

/** Colour comes in through the front door and walks through the house. */
export const FLOOD_FROM = 2.75;
const FLOOD_STEP = 0.2;
const ROOM_LIST: Omit<Room, "d">[] = [
  { key: "foyer", rect: [20, 220, 100, 300], origin: [60, 300], label: [60, 238], size: "8′ × 8′" },
  { key: "pooja", rect: [20, 140, 100, 220], origin: [100, 175], label: [60, 205], size: "8′ × 8′" },
  { key: "living", rect: [100, 140, 380, 300], origin: [100, 260], label: [196, 176], size: "28′ × 16′" },
  { key: "kitchen", rect: [225, 20, 380, 140], origin: [295, 140], label: [292, 86], size: "15′6″ × 12′" },
  { key: "bed", rect: [20, 20, 160, 140], origin: [135, 140], label: [70, 112], size: "14′ × 12′" },
  { key: "bath", rect: [160, 20, 225, 140], origin: [187, 140], label: [192, 74], size: "6′6″ × 12′" },
  { key: "balcony", rect: [220, 300, 380, 346], origin: [300, 300], label: [300, 330], size: "16′ × 4′6″" },
];

export const ROOMS: Room[] = ROOM_LIST.map((room, i) => ({ ...room, d: Number((FLOOD_FROM + i * FLOOD_STEP).toFixed(2)) }));

export const roomOf = (key: RoomKey) => ROOMS.find((r) => r.key === key)!;

/** Radius that covers a room from its doorway. */
export function floodRadius(room: Room): number {
  const [x1, y1, x2, y2] = room.rect;
  const [ox, oy] = room.origin;
  return Math.ceil(Math.max(...[x1, x2].flatMap((x) => [y1, y2].map((y) => Math.hypot(x - ox, y - oy))))) + 2;
}

/** When the lines that are not walls (furniture, sizes, labels) come in. */
export const DETAIL_AT = 2.25;
/** The compass: swings in while the walls are drawn and settles on north. */
export const COMPASS = { cx: 58, cy: 344, r: 21, d: 1.1 };
/** The title block starts lettering as the last room fills. */
export const LETTERING_AT = ROOMS[ROOMS.length - 1].d + 0.45;
