import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";

export const meta: TemplateMeta = {
  key: "other-radio",
  occasion: "OTHER",
  name: "Akashvani",
  description:
    "The family’s old valve radio — the guest switches it on, the dial lamp warms up, the needle sweeps past the stations and settles on yours, and an important announcement comes through.",
  sections: ALL_SECTIONS,
  palettes: [
    { key: "teak", label: "Teak & cream dial", swatch: ["#5A3219", "#EADBB4", "#B3261E", "#4F8A4B"] },
    { key: "bakelite", label: "Bakelite maroon", swatch: ["#4A1418", "#F3E4CC", "#E9A93B", "#7A2A2E"] },
    { key: "transistor", label: "Transistor two-tone", swatch: ["#2F5E5A", "#F2EBDD", "#C7402E", "#9FC9BD"] },
  ],
  sortOrder: 13,
};
