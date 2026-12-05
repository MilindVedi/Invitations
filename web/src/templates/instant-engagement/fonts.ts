import { Bricolage_Grotesque, Kalam } from "next/font/google";

/**
 * Kalam for everything written by hand — the caption on the photo, story
 * captions, the note, dates on the pinned cards. It is an Indian handwriting
 * face (Latin + Devanagari), loose but always legible, not a script.
 * Bricolage Grotesque for what is read and for headings: a slightly quirky
 * grotesque whose narrow width (wdth axis) makes headings feel like
 * stickers from a label maker without going mechanical.
 */
export const handFont = Kalam({
  weight: ["300", "400", "700"],
  subsets: ["latin", "devanagari"],
  variable: "--in-font-hand",
  display: "swap",
});

export const textFont = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  variable: "--in-font-text",
  display: "swap",
});
