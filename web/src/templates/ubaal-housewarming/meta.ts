import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";

export const meta: TemplateMeta = {
  key: "housewarming-ubaal",
  occasion: "HOUSEWARMING",
  name: "Ubaal",
  description:
    "The first milk boils in the new kitchen: a brass patila on the flame rises, foams and spills over its rim for prosperity, and your family's name appears as the milk settles.",
  sections: ALL_SECTIONS,
  palettes: [
    { key: "pital", label: "Brass & morning steel", swatch: ["#ECEAE3", "#C3923A", "#DCE0DF", "#34383A"] },
    { key: "tamba", label: "Copper & terracotta tile", swatch: ["#EBD5BF", "#BE6B3E", "#B9603F", "#4A2A1E"] },
    { key: "raat", label: "Night kitchen", swatch: ["#1C2226", "#C9994A", "#24343A", "#EEE7D9"] },
  ],
  sortOrder: 11,
};
