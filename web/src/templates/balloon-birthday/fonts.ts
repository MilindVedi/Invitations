import { Bagel_Fat_One, Fredoka } from "next/font/google";

/**
 * Bagel Fat One for display (names, the age, headings, countdown digits) and
 * Fredoka — variable in weight and width — for everything read. See DESIGN.md.
 */
export const displayFont = Bagel_Fat_One({
  weight: "400",
  subsets: ["latin", "latin-ext"],
  variable: "--bp-font-display",
  display: "swap",
});

export const textFont = Fredoka({
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  variable: "--bp-font-text",
  display: "swap",
});
