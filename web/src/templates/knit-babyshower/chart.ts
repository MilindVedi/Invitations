/**
 * The knitting chart: a baby sweater front on a stitch grid, worked from the
 * hem up the way a nani knits it. Pure data — knit.tsx draws it.
 *
 * Row 0 is the hem (bottom). Each cell is one stitch:
 *   null  no fabric (beside the body, inside the neck)
 *   "r"   ribbing (hem and cuffs), the knit columns
 *   "p"   ribbing, the purl columns
 *   "w"   main wool
 *   "m"   colourwork wool (the initials and the zigzag bands)
 */

export type Stitch = "w" | "m" | "r" | "p" | null;

export const COLS = 41;
export const ROWS = 38;
/** Body columns; the sleeves stretch out to the edges higher up. */
const BODY_L = 9;
const BODY_R = 31;
const HEM_ROWS = 4;
/** First rows of the knitting that are on the needles before the guest opens. */
export const CAST_ON_ROWS = HEM_ROWS;

/** 5×7 capitals, top row first. */
const GLYPHS: Record<string, string[]> = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
  C: [".####", "#....", "#....", "#....", "#....", "#....", ".####"],
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
  G: [".####", "#....", "#....", "#..##", "#...#", "#...#", ".###."],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  I: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"],
  J: ["..###", "...#.", "...#.", "...#.", "...#.", "#..#.", ".##.."],
  K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
  N: ["#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#", "#...#"],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  Q: [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  V: ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
  W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"],
  X: ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"],
  Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
  Z: ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
};

const HEART = [".##.##.", "#######", "#######", "#######", ".#####.", "..###..", "...#..."];

/** Top row of the monogram (7 rows tall, so rows 14–20). */
const MONO_TOP = 20;
/** The zigzag bands: three rows each, hem band and yoke band. */
const BANDS = [7, 31];
const ZIGZAG = ["#...", ".#.#", "..#."];

/** A Latin capital we can knit, or null (other scripts get the heart alone). */
export function knittable(initial: string | undefined): string | null {
  if (!initial) return null;
  const plain = initial.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase();
  return GLYPHS[plain] ? plain : null;
}

/** Outward distance from the body edge for a sleeve column (1–9), or 0 for the body. */
function sleeveDistance(c: number): number {
  if (c < BODY_L) return BODY_L - c;
  if (c > BODY_R) return c - BODY_R;
  return 0;
}

/** Whether there is fabric at a stitch: the body, a drooping sleeve each side, the neck scooped out. */
function fabric(r: number, c: number): boolean {
  const d = sleeveDistance(c);
  if (d > 0) return r >= 25 - Math.round(d * 1.3) && r <= 36 - Math.round(d * 0.9);
  const neckRow = r - 33;
  if (neckRow >= 0 && c >= 18 - neckRow && c <= 22 + neckRow) return false;
  // Rounded shoulders.
  if (r === 37 && (c === BODY_L || c === BODY_R)) return false;
  return true;
}

/** The monogram: each glyph is 7 rows of strings; joined with one stitch between. */
function monogram(letters: (string | null)[]): string[] {
  const glyphs: string[][] = [];
  const pair = letters.length === 2;
  const [a, b] = letters;
  // A pair gets two stitches either side of the heart so the letters read on their own.
  let gap = ".";
  if (pair && a && b) {
    glyphs.push(GLYPHS[a], HEART, GLYPHS[b]);
    gap = "..";
  } else if (!pair && a) glyphs.push(HEART, GLYPHS[a], HEART);
  else glyphs.push(HEART);
  return Array.from({ length: 7 }, (_, row) => glyphs.map((g) => g[row]).join(gap));
}

export function knitChart(letters: (string | null)[]): Stitch[][] {
  const mono = monogram(letters);
  const monoWidth = mono[0].length;
  const monoLeft = Math.round((BODY_L + BODY_R + 1) / 2 - monoWidth / 2);

  const rows: Stitch[][] = [];
  for (let r = 0; r < ROWS; r++) {
    const row: Stitch[] = [];
    for (let c = 0; c < COLS; c++) {
      if (!fabric(r, c)) {
        row.push(null);
        continue;
      }
      const cuff = sleeveDistance(c) >= 8;
      if (r < HEM_ROWS || cuff) {
        row.push(c % 2 === 0 ? "r" : "p");
        continue;
      }
      let stitch: Stitch = "w";
      const band = BANDS.find((b) => r <= b && r > b - 3);
      if (band !== undefined && ZIGZAG[band - r][c % 4] === "#") stitch = "m";
      const mr = MONO_TOP - r;
      if (mr >= 0 && mr < 7) {
        const mc = c - monoLeft;
        if (mc >= 0 && mc < monoWidth && mono[mr][mc] === "#") stitch = "m";
      }
      row.push(stitch);
    }
    rows.push(row);
  }
  return rows;
}
