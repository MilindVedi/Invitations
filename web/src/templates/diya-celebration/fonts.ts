import { Eczar, Sarala } from "next/font/google";

/**
 * Eczar (display, Latin + Devanagari) and Sarala (text, Latin + Devanagari) —
 * see DESIGN.md. Loaded only on pages that render this template.
 */
export const displayFont = Eczar({
  weight: ["500", "600", "700"],
  subsets: ["latin", "devanagari"],
  variable: "--dy-font-display",
  display: "swap",
});

export const textFont = Sarala({
  weight: ["400", "700"],
  subsets: ["latin", "devanagari"],
  variable: "--dy-font-text",
  display: "swap",
});
