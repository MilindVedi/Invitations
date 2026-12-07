import { Fraunces, Shrikhand } from "next/font/google";

/**
 * Shrikhand — a fat, swinging display face with the ’70s film-poster and LP
 * title swagger: the names, headings and the label. Fraunces — a soft
 * old-style serif (SOFT axis turned up) for everything that is read, like the
 * typeset sleeve notes on the back of an LP. Loaded only on pages that render
 * this template.
 */
export const displayFont = Shrikhand({
  weight: "400",
  subsets: ["latin", "latin-ext"],
  variable: "--gm-font-display",
  display: "swap",
});

export const textFont = Fraunces({
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  axes: ["SOFT", "opsz"],
  variable: "--gm-font-text",
  display: "swap",
});
