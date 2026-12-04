import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";

export const meta: TemplateMeta = {
  key: "wedding-noor",
  occasion: "WEDDING",
  name: "Noor",
  description:
    "A nikah and walima invitation under a crescent moon: gold girih tilework assembles itself outward from a single star, and the couple’s names appear in the lamplight at its centre.",
  sections: ALL_SECTIONS,
  palettes: [
    { key: "zumurrud", label: "Emerald & gold", swatch: ["#0B2925", "#1E5A4D", "#D9B464", "#F3EAD3"] },
    { key: "shab", label: "Midnight & silver", swatch: ["#0D1430", "#2A3766", "#C9D1E0", "#EEF0F6"] },
    { key: "gulab", label: "Dusty rose & gold", swatch: ["#4A2530", "#C98B8F", "#E3B877", "#FBEDE6"] },
  ],
  sortOrder: 50,
};
