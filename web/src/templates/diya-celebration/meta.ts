import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";

export const meta: TemplateMeta = {
  key: "other-diya",
  occasion: "OTHER",
  name: "Diya",
  description:
    "A dark courtyard with a rangoli and a ring of clay lamps — the guest lights the first diya and the flame passes round, bringing each line of the invitation into the light.",
  sections: ALL_SECTIONS,
  palettes: [
    { key: "amavasya", label: "Amavasya night", swatch: ["#15183D", "#FF9E2C", "#E8B95A", "#F6EAD4"] },
    { key: "rangoli", label: "Rangoli colours", swatch: ["#2A0E2E", "#E0307A", "#F7A21B", "#1FA59A"] },
    { key: "ivory", label: "Ivory morning", swatch: ["#F6EEE1", "#9C3A1E", "#F2B92B", "#2E4E86"] },
  ],
  sortOrder: 10,
};
