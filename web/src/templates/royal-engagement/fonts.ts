import { Rozha_One, Tiro_Devanagari_Hindi } from "next/font/google";

/**
 * Two families, both drawn for Latin *and* Devanagari by Indic type designers
 * (see DESIGN.md): Rozha One for display, Tiro Devanagari Hindi for text.
 * Loaded only on pages that render this template.
 */
export const displayFont = Rozha_One({
  weight: "400",
  subsets: ["latin", "devanagari"],
  variable: "--rv-font-display",
  display: "swap",
});

export const textFont = Tiro_Devanagari_Hindi({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin", "devanagari"],
  variable: "--rv-font-text",
  display: "swap",
});
