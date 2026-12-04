import { Halant, Vesper_Libre } from "next/font/google";

/**
 * Two families drawn for Latin *and* Devanagari (see DESIGN.md): Vesper Libre
 * for names and headings — a high-contrast book face with the sharp wedges of
 * a letterpress wedding card — and Halant, a calm serif, for everything read.
 */
export const displayFont = Vesper_Libre({
  weight: ["500", "700", "900"],
  subsets: ["latin", "devanagari"],
  variable: "--bn-font-display",
  display: "swap",
});

export const textFont = Halant({
  weight: ["400", "500", "600"],
  subsets: ["latin", "devanagari"],
  variable: "--bn-font-text",
  display: "swap",
});
