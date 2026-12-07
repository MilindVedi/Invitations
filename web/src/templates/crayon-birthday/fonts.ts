import { Andika, Gaegu } from "next/font/google";

/**
 * Gaegu — a real child-like hand, for headings, the countdown and any letter
 * the crayon alphabet can't draw. Andika — SIL's typeface for people learning
 * to read: plain, open letterforms, so the parent reading the details never
 * squints. See DESIGN.md.
 */
export const handFont = Gaegu({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--cr-font-hand",
  display: "swap",
});

export const textFont = Andika({
  weight: ["400", "700"],
  subsets: ["latin", "latin-ext"],
  variable: "--cr-font-text",
  display: "swap",
});
