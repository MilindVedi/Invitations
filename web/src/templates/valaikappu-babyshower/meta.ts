import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";

export const meta: TemplateMeta = {
  key: "babyshower-valaikappu",
  occasion: "BABY_SHOWER",
  name: "Valaikappu",
  description:
    "A bangle ceremony for the mother-to-be: red, green and gold glass bangles slide one by one onto a velvet roll, each landing with a glint, until her name appears.",
  sections: ALL_SECTIONS,
  palettes: [
    { key: "haldi", label: "Haldi & kumkum", swatch: ["#F0BC35", "#C8152D", "#13793E", "#3D0A10"] },
    { key: "temple", label: "Temple gold", swatch: ["#2A1810", "#E8B13F", "#D11F3A", "#22955A"] },
    { key: "peacock", label: "Peacock", swatch: ["#0C3A47", "#DB3B80", "#2FB36E", "#E9B640"] },
  ],
  sortOrder: 11,
};
