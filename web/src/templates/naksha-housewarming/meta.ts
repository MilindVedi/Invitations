import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";

export const meta: TemplateMeta = {
  key: "housewarming-naksha",
  occasion: "HOUSEWARMING",
  name: "Naksha",
  description:
    "Your home’s floor plan draws itself on drafting paper — walls, door swings, a vastu compass — then the rooms fill with colour, a diya lights in the pooja room and your names are lettered into the title block.",
  sections: ALL_SECTIONS,
  palettes: [
    { key: "blueprint", label: "Blueprint & marigold", swatch: ["#1D466D", "#EEF4F9", "#F4C46A", "#A9532F"] },
    { key: "tracing", label: "Pencil on tracing paper", swatch: ["#E6E9E3", "#2E3740", "#EBB596", "#8A3A1E"] },
    { key: "mitti", label: "Terracotta site plan", swatch: ["#8A3A24", "#FBEADB", "#FFD68A", "#4E5E36"] },
  ],
  sortOrder: 13,
};
