import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";

export const meta: TemplateMeta = {
  key: "engagement-royal",
  occasion: "ENGAGEMENT",
  name: "Jharokha",
  description:
    "A royal invitation that arrives sealed in a velvet envelope — palace-window frames, inlaid florals and a shower of petals when it opens.",
  sections: ALL_SECTIONS,
  palettes: [
    { key: "burgundy", label: "Burgundy & gold", swatch: ["#4A0C17", "#C8A35F", "#F6EEDF", "#8C1D2F"] },
    { key: "emerald", label: "Emerald & gold", swatch: ["#0D3B2E", "#CDAA63", "#F5EFE1", "#7E1C2C"] },
  ],
  sortOrder: 10,
};
