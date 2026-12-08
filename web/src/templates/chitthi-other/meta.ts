import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";

export const meta: TemplateMeta = {
  key: "other-chitthi",
  occasion: "OTHER",
  name: "Chitthi",
  description:
    "A pale-blue inland letter arrives folded — a postmark thumps the date onto its stamp, then it opens along its folds to a handwritten invitation, signed by the hosts.",
  sections: ALL_SECTIONS,
  palettes: [
    { key: "inland", label: "Inland blue", swatch: ["#1F3352", "#CFE0EE", "#24477A", "#E9C77B"] },
    { key: "aerogramme", label: "Aerogramme", swatch: ["#E4E8EC", "#DCE8F3", "#B0283A", "#1F3E8C"] },
    { key: "postcard", label: "Old yellow postcard", swatch: ["#3A2618", "#EEDBA6", "#8A3A1C", "#233466"] },
  ],
  sortOrder: 11,
};
