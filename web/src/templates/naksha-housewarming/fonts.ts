import { Barlow_Condensed, Gloock, Red_Hat_Text } from "next/font/google";

/**
 * Gloock (display), Red Hat Text (text) and Barlow Condensed (the drawing's
 * lettering). See DESIGN.md. Gloock's heavy, slightly blunt serif reads like a
 * name lettered by hand into a title block; Barlow Condensed is the narrow
 * upright of architects' annotation without the cold of a monospace.
 */
export const displayFont = Gloock({
  weight: "400",
  subsets: ["latin", "latin-ext"],
  variable: "--nk-font-display",
  display: "swap",
});

export const textFont = Red_Hat_Text({
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  subsets: ["latin", "latin-ext"],
  variable: "--nk-font-text",
  display: "swap",
});

export const noteFont = Barlow_Condensed({
  weight: ["400", "500", "600"],
  subsets: ["latin", "latin-ext"],
  variable: "--nk-font-note",
  display: "swap",
});
