import { Karma, Khand, Yeseva_One } from "next/font/google";

/**
 * Three faces, each with one job (see DESIGN.md):
 * - Yeseva One — the signwriter's painted letter: the house name, headings.
 * - Khand — the condensed sign-board letter: the plate's address line, dates, numerals.
 * - Karma — Latin + Devanagari reading text, and the invocation.
 */
export const displayFont = Yeseva_One({
  weight: "400",
  subsets: ["latin", "latin-ext"],
  variable: "--nm-font-display",
  display: "swap",
});

export const signFont = Khand({
  weight: ["500", "600"],
  subsets: ["latin", "devanagari"],
  variable: "--nm-font-sign",
  display: "swap",
});

export const textFont = Karma({
  weight: ["400", "500", "600"],
  subsets: ["latin", "devanagari"],
  variable: "--nm-font-text",
  display: "swap",
});
