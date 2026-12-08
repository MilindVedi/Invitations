import { DM_Serif_Display, Familjen_Grotesk } from "next/font/google";

/**
 * DM Serif Display — a high-contrast display serif for headings and the
 * spoken lines (subtitle, closing), warm like an engraved brass plate.
 * Familjen Grotesk — a grotesk with ink-trap character, for reading text and
 * for the letters punched into the key-tag. See DESIGN.md.
 */
export const displayFont = DM_Serif_Display({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--ck-font-display",
  display: "swap",
});

export const textFont = Familjen_Grotesk({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--ck-font-text",
  display: "swap",
});
