import { Courgette, Crimson_Pro, Inknut_Antiqua } from "next/font/google";

/**
 * Three hands on one letter (see DESIGN.md): Courgette is the person writing —
 * names, the title, the signature, a P.S.; Crimson Pro is what is read — the
 * letter's body and every paragraph on the page; Inknut Antiqua is the
 * government press that printed the form — labels, headings, the stamp and the
 * postmark. Inknut also carries Devanagari, for the printed Hindi and for an
 * invocation such as ॥ श्री ॥.
 */
export const handFont = Courgette({
  weight: "400",
  subsets: ["latin"],
  variable: "--ch-font-hand",
  display: "swap",
});

export const textFont = Crimson_Pro({
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--ch-font-text",
  display: "swap",
});

export const printFont = Inknut_Antiqua({
  weight: ["400", "500", "600"],
  subsets: ["latin", "devanagari"],
  variable: "--ch-font-print",
  display: "swap",
});
