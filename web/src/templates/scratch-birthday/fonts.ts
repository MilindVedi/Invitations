import { Archivo, Big_Shoulders } from "next/font/google";

/**
 * Big Shoulders — a condensed, heavy grotesque from Chicago's signage, close
 * to the wood-type numerals on fair tickets — for the prize, the serial and
 * headings. Archivo, with its width axis, for everything read: normal width
 * for body, condensed for the small print (see DESIGN.md).
 */
export const displayFont = Big_Shoulders({
  subsets: ["latin", "latin-ext"],
  variable: "--sc-font-display",
  display: "swap",
});

export const textFont = Archivo({
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  variable: "--sc-font-text",
  display: "swap",
});
