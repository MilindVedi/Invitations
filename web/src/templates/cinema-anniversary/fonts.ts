import { Libre_Caslon_Text, Limelight } from "next/font/google";

/**
 * Limelight — art deco display with marquee-letter proportions (the sign, the
 * names, show times). Libre Caslon Text — text, with an italic for credits and
 * labels. Loaded only on pages that render this template.
 */
export const displayFont = Limelight({
  weight: "400",
  subsets: ["latin", "latin-ext"],
  variable: "--ss-font-display",
  display: "swap",
});

export const textFont = Libre_Caslon_Text({
  weight: ["400", "700"],
  style: ["normal", "italic"],
  subsets: ["latin", "latin-ext"],
  variable: "--ss-font-text",
  display: "swap",
});
