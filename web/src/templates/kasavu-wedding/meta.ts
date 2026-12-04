import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";

export const meta: TemplateMeta = {
  key: "wedding-kasavu",
  occasion: "WEDDING",
  name: "Kasavu",
  description:
    "A quiet, modern wedding invitation on unbleached handloom ivory — a single gold zari border weaves in around your names, then threads down the page as guests scroll.",
  sections: ALL_SECTIONS,
  palettes: [
    { key: "kasavu", label: "Ivory & gold", swatch: ["#F1ECDF", "#B68C3E", "#E2C47C", "#2B2620"] },
    { key: "pacha", label: "Ivory, temple green & gold", swatch: ["#F0EDE2", "#1E5B40", "#B68C3E", "#22302A"] },
    { key: "sandhya", label: "Charcoal & gold (evening)", swatch: ["#262422", "#CFA75A", "#EDD08A", "#F1E9D8"] },
  ],
  sortOrder: 60,
};
