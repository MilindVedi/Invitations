import { Amita, Martel } from "next/font/google";

/**
 * Amita (calligraphic, Latin + Devanagari) for names, headings and the hidden
 * initials; Martel (serif, Latin + Devanagari) for text. Martel has no italic,
 * so the template never asks for one.
 */
export const displayFont = Amita({
  weight: ["400", "700"],
  subsets: ["latin", "devanagari"],
  variable: "--mh-font-display",
  display: "swap",
});

export const textFont = Martel({
  weight: ["300", "400", "700"],
  subsets: ["latin", "devanagari"],
  variable: "--mh-font-text",
  display: "swap",
});
