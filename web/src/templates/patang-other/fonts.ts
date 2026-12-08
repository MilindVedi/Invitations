import { Baloo_Bhai_2, Signika } from "next/font/google";

/**
 * Baloo Bhai 2 (display, Latin + Gujarati) and Signika (text). See DESIGN.md.
 * Baloo is the round, hand-painted lettering of a kite shop's signboard in the
 * pol — and it sets a Gujarati invocation natively. Signika is a quiet
 * humanist sans that stays crisp on a bright sky.
 */
export const displayFont = Baloo_Bhai_2({
  weight: ["500", "600", "700", "800"],
  subsets: ["latin", "latin-ext", "gujarati"],
  variable: "--pt-font-display",
  display: "swap",
});

export const textFont = Signika({
  weight: ["400", "600"],
  subsets: ["latin", "latin-ext"],
  variable: "--pt-font-text",
  display: "swap",
});
