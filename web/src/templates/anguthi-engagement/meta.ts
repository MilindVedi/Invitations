import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";

export const meta: TemplateMeta = {
  key: "engagement-anguthi",
  occasion: "ENGAGEMENT",
  name: "Anguthi",
  description:
    "A modern ring-ceremony invitation on calm champagne: two fine rings glide in and interlock, your names are engraved inside the bands and the date is stamped beneath like a hallmark.",
  sections: ALL_SECTIONS,
  palettes: [
    { key: "champagne", label: "Champagne & gold", swatch: ["#EFE7DA", "#C6A15A", "#2B241D", "#F1DDA4"] },
    { key: "rosegold", label: "Blush & rose gold", swatch: ["#F3E4DE", "#D39A86", "#36201F", "#F7D5C6"] },
    { key: "platinum", label: "Ink & platinum", swatch: ["#17191E", "#B9BEC6", "#EDEBE7", "#6F747D"] },
  ],
  sortOrder: 30,
};
