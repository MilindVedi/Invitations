import { Arima, Hind_Madurai } from "next/font/google";

/**
 * Arima (display: Latin, Tamil, Malayalam) and Hind Madurai (text: Latin,
 * Tamil). See DESIGN.md. Loaded only on pages that render this template.
 */
export const displayFont = Arima({
  subsets: ["latin", "tamil", "malayalam"],
  variable: "--kl-font-display",
  display: "swap",
});

export const textFont = Hind_Madurai({
  weight: ["400", "500", "600"],
  subsets: ["latin", "tamil"],
  variable: "--kl-font-text",
  display: "swap",
});
