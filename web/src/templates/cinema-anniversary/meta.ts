import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";

export const meta: TemplateMeta = {
  key: "anniversary-cinema",
  occasion: "ANNIVERSARY",
  name: "Silver Screen",
  description:
    "An old single-screen cinema at night: the marquee lights up, velvet curtains part on a vintage title card, and the couple’s years play as film clippings, show timings and a paper ticket to reply with.",
  sections: ALL_SECTIONS,
  palettes: [
    { key: "regal", label: "Regal crimson & brass", swatch: ["#8C1427", "#C9A251", "#F3E6C9", "#2A1912"] },
    { key: "matinee", label: "Matinee teal & coral", swatch: ["#0F2E2E", "#C2503C", "#F5ECD8", "#D8B36A"] },
    { key: "silver-jubilee", label: "Silver Jubilee grey & gold", swatch: ["#26272B", "#9A9BA1", "#EDEBE5", "#CDAA55"] },
  ],
  sortOrder: 10,
};
