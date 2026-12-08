import { Catamaran, Noto_Serif_Tamil } from "next/font/google";

/**
 * Two families drawn for Latin *and* Tamil (see DESIGN.md), so an owner who
 * types her name or the invocation in Tamil gets the same voice as the
 * English: Noto Serif Tamil, a little condensed, for names and headings;
 * Catamaran for everything that is read.
 */
export const displayFont = Noto_Serif_Tamil({
  subsets: ["latin", "latin-ext", "tamil"],
  axes: ["wdth"],
  variable: "--vk-font-display",
  display: "swap",
});

export const textFont = Catamaran({
  subsets: ["latin", "latin-ext", "tamil"],
  variable: "--vk-font-text",
  display: "swap",
});
