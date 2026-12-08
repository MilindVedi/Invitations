import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";

export const meta: TemplateMeta = {
  key: "babyshower-knit",
  occasion: "BABY_SHOWER",
  name: "Sweater",
  description:
    "Nani’s knitting: a tiny woollen sweater grows row by row on the needles, with the parents’ initials worked into its chest in a second wool.",
  sections: ALL_SECTIONS,
  palettes: [
    { key: "sarson", label: "Mustard & cream", swatch: ["#D9A03A", "#F2E4C4", "#9A3B1A", "#3A2412"] },
    { key: "neel", label: "Indigo & oatmeal", swatch: ["#24305A", "#D8C9AA", "#33468C", "#E8B95A"] },
    { key: "geru", label: "Rust & sage", swatch: ["#A9B897", "#B5532B", "#F1E3C6", "#20301E"] },
  ],
  sortOrder: 13,
};
