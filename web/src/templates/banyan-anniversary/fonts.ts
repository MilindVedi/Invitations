import { Alegreya, Alegreya_Sans } from "next/font/google";

/**
 * Alegreya — a calligraphic book face with the warmth of an old field guide:
 * names, headings, the carved initials and every paragraph. Alegreya Sans —
 * its humanist sibling, for the small working text (times, labels, buttons).
 * Loaded only on pages that render this template.
 */
export const displayFont = Alegreya({
  weight: ["400", "500", "700", "800"],
  style: ["normal", "italic"],
  subsets: ["latin", "latin-ext"],
  variable: "--by-font-display",
  display: "swap",
});

export const textFont = Alegreya_Sans({
  weight: ["400", "500", "700"],
  subsets: ["latin", "latin-ext"],
  variable: "--by-font-text",
  display: "swap",
});
