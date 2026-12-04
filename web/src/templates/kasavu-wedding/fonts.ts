import { Bodoni_Moda, Manjari } from "next/font/google";

/**
 * Bodoni Moda (display) and Manjari (text, Latin + Malayalam). See DESIGN.md.
 * Bodoni's optical-size axis lets the names run at hairline contrast while the
 * same family stays sturdy at event-name sizes; Manjari is a Malayalam face
 * first, so the closing സ്വാഗതം and any Malayalam the owner types are native.
 */
export const displayFont = Bodoni_Moda({
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--ks-font-display",
  display: "swap",
});

export const textFont = Manjari({
  weight: ["400", "700"],
  subsets: ["latin", "malayalam"],
  variable: "--ks-font-text",
  display: "swap",
});
