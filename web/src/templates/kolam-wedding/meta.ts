import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";

export const meta: TemplateMeta = {
  key: "wedding-kolam",
  occasion: "WEDDING",
  name: "Kolam",
  description:
    "A South Indian wedding invitation in Kanjeevaram silk — a rice-flour kolam draws itself around your photograph in one continuous line, then jasmine strings and a silk border carry the day’s events.",
  sections: ALL_SECTIONS,
  palettes: [
    { key: "kanjeevaram", label: "Kanjeevaram red & green", swatch: ["#7A1426", "#1E5A36", "#E8B95A", "#F7F0E3"] },
    { key: "peacock", label: "Peacock blue & magenta", swatch: ["#0F4C68", "#8E1652", "#E3BC63", "#F3F1EA"] },
    { key: "kasavu", label: "Kasavu cream & gold", swatch: ["#F1EAD8", "#B88A2E", "#3A1A12", "#2B2116"] },
  ],
  sortOrder: 20,
};
