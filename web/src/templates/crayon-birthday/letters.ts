/**
 * A child's crayon alphabet: capitals and digits as single strokes, the way a
 * five-year-old writes them — straight lines where possible, round where a
 * letter has to be round, each stroke in the order a child would draw it.
 *
 * Every glyph sits in a 10 × 14 box (y down). `w` is the advance width in the
 * same units. Strokes are SVG path data; the drawing animates each one with
 * stroke-dashoffset (pathLength = 1), so stroke order is drawing order.
 */

export interface Glyph {
  w: number;
  strokes: string[];
}

const O = "M5 0 C-1.4 0 -1.4 14 5 14 C11.4 14 11.4 0 5 0";
const P = "M1 0 H5 C10 0 10 7.5 5 7.5 H1";

export const GLYPHS: Record<string, Glyph> = {
  A: { w: 10, strokes: ["M0 14 L5 0 L10 14", "M2.3 8.6 H7.7"] },
  B: { w: 9.5, strokes: ["M1 14 V0", "M1 0 H5 C9 0 9 7 5 7 H1", "M1 7 H5.5 C10 7 10 14 5.5 14 H1"] },
  C: { w: 9.5, strokes: ["M9.5 2.5 C7 -0.8 0.8 0 0.8 7 C0.8 14 7 14.8 9.5 11.5"] },
  D: { w: 10, strokes: ["M1 14 V0", "M1 0 H4 C11 0 11 14 4 14 H1"] },
  E: { w: 9, strokes: ["M9 0 H1 V14 H9", "M1 7 H7"] },
  F: { w: 9, strokes: ["M9 0 H1 V14", "M1 7 H7"] },
  G: { w: 10, strokes: ["M9.5 2.5 C7 -0.8 0.8 0 0.8 7 C0.8 14 9.5 15 9.5 8 H5.5"] },
  H: { w: 10, strokes: ["M1 0 V14", "M9 0 V14", "M1 7 H9"] },
  I: { w: 7, strokes: ["M3.5 0 V14", "M0.5 0 H6.5", "M0.5 14 H6.5"] },
  J: { w: 9.5, strokes: ["M3 0 H9.5", "M7.5 0 V10 C7.5 15 1 15 1 10.5"] },
  K: { w: 9.5, strokes: ["M1 0 V14", "M9 0 L1 8.5", "M3.6 5.8 L9.5 14"] },
  L: { w: 8.5, strokes: ["M1 0 V14 H8.5"] },
  M: { w: 11, strokes: ["M0.5 14 V0 L5.5 8.5 L10.5 0 V14"] },
  N: { w: 10, strokes: ["M1 14 V0 L9 14 V0"] },
  O: { w: 10.5, strokes: [O] },
  P: { w: 9.5, strokes: ["M1 14 V0", P] },
  Q: { w: 10.5, strokes: [O, "M6 9.5 L10.5 14.5"] },
  R: { w: 9.5, strokes: ["M1 14 V0", P, "M4.5 7.5 L9.5 14"] },
  S: { w: 9.5, strokes: ["M9 2.2 C7 -0.5 1 -0.2 1 3.5 C1 7 9 6.5 9 10.5 C9 14.5 2.5 14.8 0.8 11.8"] },
  T: { w: 10, strokes: ["M0.5 0 H9.5", "M5 0 V14"] },
  U: { w: 10, strokes: ["M1 0 V9.5 C1 15.5 9 15.5 9 9.5 V0"] },
  V: { w: 10, strokes: ["M0.5 0 L5 14 L9.5 0"] },
  W: { w: 12, strokes: ["M0 0 L3 14 L6 5 L9 14 L12 0"] },
  X: { w: 10, strokes: ["M1 0 L9 14", "M9 0 L1 14"] },
  Y: { w: 10, strokes: ["M0.5 0 L5 7 L9.5 0", "M5 7 V14"] },
  Z: { w: 10, strokes: ["M1 0 H9 L1 14 H9"] },
  "0": { w: 10, strokes: ["M5 0 C-0.6 0 -0.6 14 5 14 C10.6 14 10.6 0 5 0"] },
  "1": { w: 8, strokes: ["M1.5 3 L5 0 V14", "M1.5 14 H8"] },
  "2": { w: 10, strokes: ["M1 3.5 C1.5 -0.8 9 -0.8 9 4 C9 7 4 9.5 1 14 H9.5"] },
  "3": { w: 10, strokes: ["M1.2 2 C4 -0.8 9 0 8.6 3.5 C8.2 6.4 4 7 4 7 C9 7 10 10 9 12 C7.5 15 2.5 14.5 1 12"] },
  "4": { w: 10.5, strokes: ["M6.5 0 L0.5 9.5 H10.5", "M7.5 4.5 V14"] },
  "5": { w: 10, strokes: ["M9 0 H2.2 L1.4 6.5", "M1.4 6.5 C4 5 9.5 5.5 9.5 10 C9.5 14.5 3 15 1 12"] },
  "6": { w: 10, strokes: ["M8.5 1 C4 -0.5 1 3 1 9 C1 14 9 15 9 10 C9 6 3 6 1.2 9.5"] },
  "7": { w: 10, strokes: ["M0.5 0 H9.5 L4 14"] },
  "8": { w: 10, strokes: ["M5 7 C0 6 0.5 0 5 0 C9.5 0 10 6 5 7 C-0.5 8 0 14 5 14 C10 14 10.5 8 5 7"] },
  "9": { w: 10, strokes: ["M8.8 4.5 C7 8 1 7.5 1 4 C1 0 9 -0.5 9 4.5 V14"] },
  "&": { w: 10, strokes: ["M9.5 14 L2.6 4.6 C1.2 2.2 2.8 0 4.8 0 C7 0 7.6 2.6 5.8 4.4 L2.2 8 C0 10.2 0.8 14 4.5 14 C7 14 8.6 11.4 9.2 9"] },
  "!": { w: 4, strokes: ["M2 0 V9.5", "M2 13.1 V13.5"] },
  "-": { w: 7, strokes: ["M1 7.5 H6"] },
  "'": { w: 3, strokes: ["M1.5 0 V3.5"] },
  "’": { w: 3, strokes: ["M1.5 0 V3.5"] },
  ".": { w: 3, strokes: ["M1.5 13.2 V13.5"] },
};

/** Gap between letters and the width of a space, in glyph units. */
export const LETTER_GAP = 2.6;
export const SPACE = 6;

/** A five-pointed star in the glyph box, for when there is no age to write. */
export const STAR = "M5 -0.5 L6.7 4.6 L11.8 4.7 L7.8 7.9 L9.2 13 L5 10 L0.8 13 L2.2 7.9 L-1.8 4.7 L3.3 4.6 Z";

/** Letters the alphabet cannot draw (Indic scripts, accents) are written in the hand font instead, in a box this wide. */
export const FALLBACK_W = 10;

export function glyphFor(char: string): Glyph | undefined {
  return GLYPHS[char.toLocaleUpperCase("en-IN")];
}
