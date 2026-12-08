import { Proza_Libre, Tiro_Devanagari_Marathi } from "next/font/google";

/**
 * Tiro Devanagari Marathi (display, Latin + Devanagari, roman and italic) for
 * the woven name, headings and the Marathi closing; Proza Libre, a humanist
 * sans with open forms, for everything that is read. See DESIGN.md.
 */
export const displayFont = Tiro_Devanagari_Marathi({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin", "latin-ext", "devanagari"],
  variable: "--gd-font-display",
  display: "swap",
});

export const textFont = Proza_Libre({
  weight: ["400", "500", "600"],
  subsets: ["latin", "latin-ext"],
  variable: "--gd-font-text",
  display: "swap",
});
