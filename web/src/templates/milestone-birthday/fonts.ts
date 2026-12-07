import { Abhaya_Libre, Sahitya } from "next/font/google";

/**
 * Abhaya Libre (display): a book serif with sturdy lining figures — the
 * counter's drums, the age, the name and headings. Sahitya (text): a calm,
 * wide serif drawn for Latin and Devanagari, so invocations such as
 * "॥ श्री गणेशाय नमः ॥" render in the same voice as the rest of the card.
 */
export const displayFont = Abhaya_Libre({
  weight: ["500", "600", "700", "800"],
  subsets: ["latin", "latin-ext"],
  variable: "--ms-font-display",
  display: "swap",
});

export const textFont = Sahitya({
  weight: ["400", "700"],
  subsets: ["latin", "devanagari"],
  variable: "--ms-font-text",
  display: "swap",
});
