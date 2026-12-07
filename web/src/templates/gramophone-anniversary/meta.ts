import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";

export const meta: TemplateMeta = {
  key: "anniversary-gramophone",
  occasion: "ANNIVERSARY",
  name: "Gramophone",
  description:
    "Your song on an old Hindi film LP: the record slides out of its sleeve, the needle drops and the label with your names and years spins, then the page reads like the album — track list, liner notes and a request slip to reply with.",
  sections: ALL_SECTIONS,
  palettes: [
    { key: "lal", label: "Record-shop red & mustard", swatch: ["#9B1D18", "#F0B53D", "#F7E8C9", "#151213"] },
    { key: "geet", label: "Mustard & teal (’70s)", swatch: ["#E2A93B", "#13615C", "#C4521E", "#0E3533"] },
    { key: "ivory", label: "Ivory, black & cobalt", swatch: ["#EEE8DA", "#161414", "#2140A0", "#D9452B"] },
  ],
  sortOrder: 20,
};
