import { Outfit, Tilt_Neon } from "next/font/google";

/**
 * Tilt Neon — a rounded monoline drawn to imitate bent glass tube — for the
 * sign, readout and headings; Outfit for everything that is read.
 */
export const neonFont = Tilt_Neon({
  subsets: ["latin"],
  variable: "--nn-font-neon",
  display: "swap",
});

export const textFont = Outfit({
  subsets: ["latin"],
  variable: "--nn-font-text",
  display: "swap",
});
