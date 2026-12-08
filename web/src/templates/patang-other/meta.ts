import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";

export const meta: TemplateMeta = {
  key: "other-patang",
  occasion: "OTHER",
  name: "Patang",
  description:
    "A rooftop kite afternoon — a tissue-paper patang lifts off the parapet on its manja, tugs and climbs in gusts, and settles high in a wide sky above your invitation.",
  sections: ALL_SECTIONS,
  palettes: [
    { key: "uttarayan", label: "Noon sky", swatch: ["#9FD4EC", "#E8287A", "#FFC93C", "#0E2A3F"] },
    { key: "sandhya", label: "Dusk orange", swatch: ["#F39A5C", "#5B2A86", "#2FA36B", "#3A1430"] },
    { key: "varsha", label: "Monsoon grey-green", swatch: ["#9FB3A8", "#D9412B", "#F3EEDF", "#1B2A24"] },
  ],
  sortOrder: 14,
};
