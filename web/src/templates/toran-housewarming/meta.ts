import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";

export const meta: TemplateMeta = {
  key: "housewarming-toran",
  occasion: "HOUSEWARMING",
  name: "Toran",
  description:
    "A carved front door hung with a marigold toran swings open in 3D, lamplight spills over the rangoli, and guests step inside a home of nameplate, wall calendar, dining table and photo wall.",
  sections: ALL_SECTIONS,
  palettes: [
    { key: "teak", label: "Teak & marigold", swatch: ["#7B4321", "#ECCB97", "#F5A50F", "#8C3B22"] },
    { key: "neel", label: "Indigo & lime-white", swatch: ["#2C4A86", "#EEF0EC", "#F5A50F", "#5D6B66"] },
    { key: "haldi", label: "Turmeric & bottle green", swatch: ["#1F4E3A", "#E8B53E", "#F08A12", "#7E2E1E"] },
  ],
  sortOrder: 10,
};
