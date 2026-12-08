import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";

export const meta: TemplateMeta = {
  key: "babyshower-clothesline",
  occasion: "BABY_SHOWER",
  name: "Aangan",
  description:
    "A sunlit terrace clothesline: tiny baby clothes are pegged up one by one — a jhabla, a little kurta, a langot, a cap and booties — with the parents’ names block-printed across them.",
  sections: ALL_SECTIONS,
  palettes: [
    { key: "chuna", label: "Whitewash & sky", swatch: ["#9CC8E3", "#F3F3EE", "#F2BE45", "#86BFA9"] },
    { key: "dopahar", label: "Mustard afternoon", swatch: ["#E2A93E", "#FBF5E8", "#C2306A", "#2E4677"] },
    { key: "dabu", label: "Indigo dabu print", swatch: ["#1B2647", "#4C66A8", "#EFE8D6", "#A93E2B"] },
  ],
  sortOrder: 14,
};
