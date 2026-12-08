import { Fraunces, Manrope } from "next/font/google";

/**
 * Fraunces (display) with its SOFT axis turned right up: a round, puffy
 * old-style serif, the closest a typeface gets to letters knitted in wool —
 * and Manrope for everything that is read: plain, warm, very legible at
 * small sizes on a coloured ground. See DESIGN.md.
 */
export const displayFont = Fraunces({
  subsets: ["latin", "latin-ext"],
  axes: ["SOFT", "WONK", "opsz"],
  variable: "--kn-font-display",
  display: "swap",
});

export const textFont = Manrope({
  subsets: ["latin", "latin-ext"],
  variable: "--kn-font-text",
  display: "swap",
});
