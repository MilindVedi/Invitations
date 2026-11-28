import { Baloo_Paaji_2, Mukta_Mahee } from "next/font/google";

/**
 * Two Ek Type families, both drawn for Latin *and* Gurmukhi (see DESIGN.md):
 * Baloo Paaji 2 for names and headings — rounded, heavy, like letters filled
 * with thread — and Mukta Mahee for everything that is read.
 */
export const displayFont = Baloo_Paaji_2({
  weight: ["600", "700", "800"],
  subsets: ["latin", "gurmukhi"],
  variable: "--pk-font-display",
  display: "swap",
});

export const textFont = Mukta_Mahee({
  weight: ["400", "500", "600"],
  subsets: ["latin", "gurmukhi"],
  variable: "--pk-font-text",
  display: "swap",
});
