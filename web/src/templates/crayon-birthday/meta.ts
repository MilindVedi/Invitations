import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";

export const meta: TemplateMeta = {
  key: "birthday-crayon",
  occasion: "BIRTHDAY",
  name: "Crayon",
  description:
    "A child’s birthday invitation in a school drawing book: lift the cover and a wax-crayon picture draws itself — the sun, the cake, the birthday child and their name in wobbly capitals.",
  sections: ALL_SECTIONS,
  palettes: [
    { key: "classic", label: "Classic crayon box", swatch: ["#E0352B", "#2867D2", "#F5BE1A", "#2E9E48"] },
    { key: "pastel", label: "Pastel crayon box", swatch: ["#C2417A", "#8E6BD8", "#F4A0BE", "#76C9A1"] },
    { key: "jungle", label: "Jungle crayon box", swatch: ["#2D7F36", "#E0611F", "#F2A21B", "#7A4E26"] },
  ],
  sortOrder: 50,
};
