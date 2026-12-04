import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";

export const meta: TemplateMeta = {
  key: "wedding-banarasi",
  occasion: "WEDDING",
  name: "Banarasi",
  description:
    "A North Indian wedding invitation on Banarasi silk: gold zari threads weave the brocade, its butis and pallu border, then the couple’s names appear woven in gold.",
  sections: ALL_SECTIONS,
  palettes: [
    { key: "lal", label: "Red & gold", swatch: ["#7A0E1D", "#E2B65A", "#54070F", "#2F7A58"] },
    { key: "pyaazi", label: "Onion-pink & silver", swatch: ["#7E3048", "#E4E2EA", "#5A1E31", "#F3C4CC"] },
    { key: "neelambari", label: "Midnight blue & gold", swatch: ["#14214B", "#E0B45A", "#0B1433", "#B4304C"] },
  ],
  sortOrder: 40,
};
