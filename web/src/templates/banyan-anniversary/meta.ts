import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";

export const meta: TemplateMeta = {
  key: "anniversary-banyan",
  occasion: "ANNIVERSARY",
  name: "Banyan",
  description:
    "A marriage as a tree that grew: on the cut face of a trunk, one growth ring appears for every year around the couple’s carved initials, then the day unfolds in pressed leaves and hanging roots.",
  sections: ALL_SECTIONS,
  palettes: [
    { key: "teak", label: "Teak & cream", swatch: ["#A8723F", "#EFE5D2", "#3F5E24", "#4A3121"] },
    { key: "sheesham", label: "Dark sheesham", swatch: ["#28190F", "#8B4B2C", "#B4CB8A", "#F2E4CE"] },
    { key: "birch", label: "Pale birch & moss", swatch: ["#ECEEE4", "#E6D1A6", "#405E28", "#34322C"] },
  ],
  sortOrder: 30,
};
