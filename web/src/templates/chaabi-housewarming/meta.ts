import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";

export const meta: TemplateMeta = {
  key: "housewarming-chaabi",
  occasion: "HOUSEWARMING",
  name: "Chaabi",
  description:
    "The keys to the new home: a brass key slides into an old Indian padlock, turns with two firm clicks, the shackle springs open and the key-tag swings round to show your names.",
  sections: ALL_SECTIONS,
  palettes: [
    { key: "peetal", label: "Brass on teal", swatch: ["#1E5B57", "#D9B565", "#F2EAD3", "#8A6420"] },
    { key: "genda", label: "Steel on marigold", swatch: ["#E39B26", "#C9CED2", "#F6E6C0", "#2D2112"] },
    { key: "neel", label: "Antique brass on indigo", swatch: ["#2A3A70", "#C49A52", "#F1E9D8", "#5C4318"] },
  ],
  sortOrder: 12,
};
