import { Federo, Mulish } from "next/font/google";

/**
 * Federo (display) — 1930s deco capitals with real weight, the lettering of a
 * dial glass and a brand plate — and Mulish (text), a plain, open sans that
 * stays readable small. See DESIGN.md.
 */
export const displayFont = Federo({
  weight: "400",
  subsets: ["latin"],
  variable: "--rd-font-display",
  display: "swap",
});

export const textFont = Mulish({
  weight: ["400", "600", "700"],
  subsets: ["latin"],
  variable: "--rd-font-text",
  display: "swap",
});
