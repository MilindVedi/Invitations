import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";

export const meta: TemplateMeta = {
  key: "birthday-balloons",
  occasion: "BIRTHDAY",
  name: "Balloon Pop",
  description:
    "A paper-craft pop-up scene for a child’s party — guests pop a bunch of balloons to reveal the date, time and place, and the big one with the age opens the invitation.",
  sections: ALL_SECTIONS,
  palettes: [
    { key: "sunshine", label: "Sunshine", swatch: ["#CDE9FA", "#FFC93C", "#F4583A", "#4DA6E3"] },
    { key: "bubblegum", label: "Bubblegum", swatch: ["#FFE0EC", "#FF77AC", "#5CCFAE", "#B49AF0"] },
    { key: "jungle", label: "Jungle", swatch: ["#D6EEDB", "#45A865", "#FF8C38", "#F0CD8C"] },
  ],
  sortOrder: 20,
};
