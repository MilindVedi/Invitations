import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";

export const meta: TemplateMeta = {
  key: "babyshower-godh",
  occasion: "BABY_SHOWER",
  name: "Godh",
  description:
    "A godh bharai invitation on a silk sari: blessings drop one by one into the pallu — a coconut, fruit, mithai, marigolds and a silver rattle — then her name is woven into the border.",
  sections: ALL_SECTIONS,
  palettes: [
    {
      key: "haldi",
      label: "Haldi yellow & maroon",
      swatch: ["#E9B422", "#7A1424", "#D9A93A", "#2E6B3A"],
    },
    {
      key: "paithani",
      label: "Paithani green & rani",
      swatch: ["#1E5E46", "#9C1C5A", "#E2B85A", "#F6EBD0"],
    },
    {
      key: "rani",
      label: "Rani pink & green",
      swatch: ["#B0144F", "#145A3C", "#E8BE5C", "#FFF1DE"],
    },
  ],
  sortOrder: 12,
};
