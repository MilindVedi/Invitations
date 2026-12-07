import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";

export const meta: TemplateMeta = {
  key: "birthday-milestone",
  occasion: "BIRTHDAY",
  name: "Milestone",
  description:
    "For a parent’s or grandparent’s big birthday: a brass year-counter rolls from the year they were born to this one, the age settles large above their name, and their life is told decade by decade.",
  sections: ALL_SECTIONS,
  palettes: [
    { key: "van", label: "Deep green & gold", swatch: ["#1E3328", "#D9B66A", "#F3EAD6", "#C49A4A"] },
    { key: "kumkum", label: "Maroon & cream", swatch: ["#5B1A20", "#EBC27A", "#F8EDDD", "#CFA257"] },
    { key: "pital", label: "Ivory & brass", swatch: ["#EEE4CF", "#2D2118", "#7F5A1A", "#B08A43"] },
  ],
  sortOrder: 40,
};
