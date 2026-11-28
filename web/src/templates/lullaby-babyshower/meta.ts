import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";

export const meta: TemplateMeta = {
  key: "babyshower-lullaby",
  occasion: "BABY_SHOWER",
  name: "Lullaby",
  description:
    "A nursery at dusk: a hand-sewn felt mobile lowers on its threads, swings when guests flick it, and opens the invitation when they tap the moon.",
  sections: ALL_SECTIONS,
  palettes: [
    { key: "dusk", label: "Lavender dusk", swatch: ["#B9AED6", "#F4CDB4", "#343A6B", "#F3D58B"] },
    { key: "mint", label: "Mint & butter", swatch: ["#B5D8C8", "#FAEEC6", "#2B5052", "#F6D978"] },
    { key: "blush", label: "Blush & sage", swatch: ["#DDB3BA", "#FBE8D8", "#A7B69A", "#4A3346"] },
  ],
  sortOrder: 10,
};
