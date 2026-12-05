import { Italiana, Jost } from "next/font/google";

/**
 * Italiana (display): a high-contrast hairline face with the proportions of a
 * jeweller's engraved lettering — names, headings, the engraving inside the
 * rings. Jost (text): a clean geometric sans for the catalogue details, set
 * light. See DESIGN.md.
 */
export const displayFont = Italiana({
  weight: "400",
  subsets: ["latin"],
  variable: "--ag-font-display",
  display: "swap",
});

export const textFont = Jost({
  weight: ["300", "400", "500"],
  subsets: ["latin", "latin-ext"],
  variable: "--ag-font-text",
  display: "swap",
});
