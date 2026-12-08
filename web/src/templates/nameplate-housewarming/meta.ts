import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";

export const meta: TemplateMeta = {
  key: "housewarming-nameplate",
  occasion: "HOUSEWARMING",
  name: "Naam",
  description:
    "The nameplate on the new home’s gate pillar: a signwriter’s brush paints the house name letter by letter over its chalk guide, adds a kalash and the address, and the invitation reads on beneath.",
  sections: ALL_SECTIONS,
  palettes: [
    { key: "neela", label: "Blue enamel on lime-wash", swatch: ["#1C4A8A", "#FBF8EF", "#E9EDE7", "#1D2A39"] },
    { key: "lakdi", label: "Maroon wood on laterite", swatch: ["#561A1D", "#F1C350", "#803A27", "#6A2C1E"] },
    { key: "granite", label: "Black granite & gold", swatch: ["#19191C", "#D8B465", "#E4E1DA", "#6F5317"] },
  ],
  sortOrder: 14,
};
