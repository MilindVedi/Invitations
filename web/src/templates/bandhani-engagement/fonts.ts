import { Hind_Vadodara, Rasa } from "next/font/google";

/**
 * Two families drawn for Latin *and* Gujarati (see DESIGN.md): Rasa, a
 * bookish serif with a lively italic, for names and headings; Hind Vadodara
 * for everything that is read. So the closing પધારો, a Gujarati invocation and
 * any Gujarati the owner types are set natively, not in a fallback.
 */
export const displayFont = Rasa({
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  subsets: ["latin", "gujarati"],
  variable: "--bd-font-display",
  display: "swap",
});

export const textFont = Hind_Vadodara({
  weight: ["400", "500", "600"],
  subsets: ["latin", "gujarati"],
  variable: "--bd-font-text",
  display: "swap",
});
