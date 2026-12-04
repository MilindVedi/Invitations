import { Amiri, Marcellus } from "next/font/google";

/**
 * Marcellus for names and headings — flared, inscriptional capitals cut like
 * letters in gold leaf. Amiri for everything that is read: a Naskh book face
 * with its own Latin, so an invocation the owner types in Arabic or Urdu
 * script sits in the same voice as the English around it (see DESIGN.md).
 */
export const displayFont = Marcellus({
  weight: "400",
  subsets: ["latin"],
  variable: "--nr-font-display",
  display: "swap",
});

export const textFont = Amiri({
  weight: ["400", "700"],
  style: ["normal", "italic"],
  subsets: ["latin", "arabic"],
  variable: "--nr-font-text",
  display: "swap",
});
