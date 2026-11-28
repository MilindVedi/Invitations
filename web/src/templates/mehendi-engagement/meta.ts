import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";

export const meta: TemplateMeta = {
  key: "engagement-mehendi",
  occasion: "ENGAGEMENT",
  name: "Mehendi",
  description:
    "Henna linework on warm sandalwood: a palm mandala pipes itself from a henna cone, and guests tap it to find the couple’s initials hidden in the pattern.",
  sections: ALL_SECTIONS,
  palettes: [
    { key: "henna", label: "Henna on sandalwood", swatch: ["#EBCDB2", "#8B3412", "#3A170A", "#C25A1C"] },
    { key: "rosewood", label: "Rosewood on blush", swatch: ["#EFD3CA", "#7B2431", "#3D1017", "#C2465A"] },
    { key: "peacock", label: "Gold henna on peacock", swatch: ["#0F3534", "#D7A35E", "#F3E1C7", "#F2C27A"] },
  ],
  sortOrder: 20,
};
