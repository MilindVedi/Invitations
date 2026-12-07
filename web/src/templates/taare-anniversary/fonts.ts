import { Alegreya_Sans, IM_Fell_English } from "next/font/google";

/**
 * IM Fell English — the Fell types, cut in the late 1600s, the era of
 * Flamsteed's star atlas: names, headings, plate titles and the italic labels
 * of the legend and the observing notes. Alegreya Sans — a humanist sans with
 * calligraphic roots that stays crisp at small sizes on a dark sky: everything
 * that is read, and the coordinates.
 */
export const displayFont = IM_Fell_English({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--ta-font-display",
  display: "swap",
});

export const textFont = Alegreya_Sans({
  weight: ["400", "500", "700"],
  style: ["normal", "italic"],
  subsets: ["latin", "latin-ext"],
  variable: "--ta-font-text",
  display: "swap",
});
