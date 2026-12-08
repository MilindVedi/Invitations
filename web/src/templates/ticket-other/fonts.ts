import { Anton, Saira_Condensed, Zilla_Slab } from "next/font/google";

/**
 * Three faces, three jobs (see DESIGN.md): Anton is the railway press's
 * printing — the big words on the ticket and the countdown figure; Saira
 * Condensed is the small print and the timetable's times; Zilla Slab is the
 * voice of the page, headings and text alike.
 */
export const printFont = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--tk-font-print",
  display: "swap",
});

export const smallFont = Saira_Condensed({
  weight: ["500", "600", "700"],
  subsets: ["latin"],
  variable: "--tk-font-small",
  display: "swap",
});

export const textFont = Zilla_Slab({
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--tk-font-text",
  display: "swap",
});
