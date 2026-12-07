import { Kurale, Palanquin } from "next/font/google";

/**
 * Kurale for the names and headings: a soft, calligraphic book serif with a
 * Devanagari companion, close to the lettering on a printed Indian family
 * card without being a script. Palanquin, a humanist sans also drawn for
 * Devanagari, for everything that is read. See DESIGN.md.
 */
export const displayFont = Kurale({
  weight: "400",
  subsets: ["latin", "latin-ext", "devanagari"],
  variable: "--vm-font-display",
  display: "swap",
});

export const textFont = Palanquin({
  weight: ["400", "500", "600"],
  subsets: ["latin", "latin-ext", "devanagari"],
  variable: "--vm-font-text",
  display: "swap",
});
