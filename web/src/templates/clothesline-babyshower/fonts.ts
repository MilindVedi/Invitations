import { Figtree, Young_Serif } from "next/font/google";

/**
 * Young Serif for the names and headings — a soft, heavy serif with the
 * slightly swollen strokes of a hand-carved printing block, so the names read
 * as stamped onto cotton. Figtree for everything that is read: plain, round,
 * friendly at small sizes. See DESIGN.md.
 */
export const displayFont = Young_Serif({
  weight: "400",
  subsets: ["latin", "latin-ext"],
  variable: "--cl-font-display",
  display: "swap",
});

export const textFont = Figtree({
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  subsets: ["latin", "latin-ext"],
  variable: "--cl-font-text",
  display: "swap",
});
