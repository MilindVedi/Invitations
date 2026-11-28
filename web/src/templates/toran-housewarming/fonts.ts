import { Hind, Yatra_One } from "next/font/google";

/**
 * Yatra One — hand-painted signage letterforms in Latin and Devanagari, for the
 * family name painted on the wall, Shubh-Labh and headings. Hind — sturdy
 * reading text in both scripts. Loaded only on pages that render Toran.
 */
export const displayFont = Yatra_One({
  weight: "400",
  subsets: ["latin", "devanagari"],
  variable: "--tr-font-display",
  display: "swap",
});

export const textFont = Hind({
  weight: ["400", "500", "600"],
  subsets: ["latin", "devanagari"],
  variable: "--tr-font-text",
  display: "swap",
});
