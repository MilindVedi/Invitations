import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";

export const meta: TemplateMeta = {
  key: "engagement-instant",
  occasion: "ENGAGEMENT",
  name: "Instant",
  description:
    "A playful engagement scrapbook: an instant photo slides out of the camera and develops into the two of you, with your names handwritten in its border.",
  sections: ALL_SECTIONS,
  palettes: [
    { key: "kraft", label: "Kraft paper & cherry", swatch: ["#D9BD94", "#B3122E", "#FBF8F1", "#2A1C12"] },
    { key: "blush", label: "Blush & ink", swatch: ["#F2D4CC", "#1C2440", "#FFFDF9", "#D9566E"] },
    { key: "mint", label: "Mint & tomato", swatch: ["#D3E8DB", "#E4462E", "#FFFDF8", "#1B2A24"] },
  ],
  sortOrder: 50,
};
