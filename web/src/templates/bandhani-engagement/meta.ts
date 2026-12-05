import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";

export const meta: TemplateMeta = {
  key: "engagement-bandhani",
  occasion: "ENGAGEMENT",
  name: "Bandhani",
  description:
    "A Gujarati–Marwari engagement invitation on tie-dyed cloth: tap the knotted white chunri and dye floods out from the centre, leaving a bandhani pattern of tiny dots around the couple’s names.",
  sections: ALL_SECTIONS,
  palettes: [
    { key: "laal-peela", label: "Red & turmeric yellow", swatch: ["#B8141F", "#F4B400", "#FFF7E6", "#6E0B13"] },
    { key: "rani-kesari", label: "Rani pink & saffron", swatch: ["#B0125A", "#FF9A1F", "#FFF5EC", "#5E0A2F"] },
    { key: "hara-laal", label: "Parrot green & red", swatch: ["#1E6B2E", "#E8352B", "#FFF8E8", "#174A22"] },
  ],
  sortOrder: 40,
};
