import { Delius_Swash_Caps, Nunito } from "next/font/google";

/**
 * Delius Swash Caps for names and headings (lettered, round, a swash on each
 * capital), Nunito for everything else (rounded terminals, like felt edges).
 * See DESIGN.md. Loaded only on pages that render this template.
 */
export const displayFont = Delius_Swash_Caps({
  weight: "400",
  subsets: ["latin"],
  variable: "--lb-font-display",
  display: "swap",
});

export const textFont = Nunito({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--lb-font-text",
  display: "swap",
});
