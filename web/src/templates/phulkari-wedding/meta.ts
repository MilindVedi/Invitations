import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";

export const meta: TemplateMeta = {
  key: "wedding-phulkari",
  occasion: "WEDDING",
  name: "Phulkari",
  description:
    "A Punjabi wedding invitation on hand-spun khaddar: a phulkari bagh stitches itself row by row, then the couple’s names are embroidered in silk.",
  sections: ALL_SECTIONS,
  palettes: [
    { key: "bagh", label: "Rust & gold (Bagh)", swatch: ["#8E2C1B", "#F2B33D", "#D9367C", "#82B83B"] },
    { key: "rani", label: "Rani pink & gold", swatch: ["#87144E", "#F4B942", "#8CC63F", "#F28A2E"] },
    { key: "raat", label: "Indigo & silks (Raat)", swatch: ["#1E2757", "#F0B43C", "#E04C8C", "#86C046"] },
  ],
  sortOrder: 30,
  /** The owner can set a photo inside the bagh panel (hero.patternMediaId). */
  features: { patternPhoto: true },
};
