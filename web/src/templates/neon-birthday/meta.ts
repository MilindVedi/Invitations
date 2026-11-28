import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";
import { PALETTES } from "./config";

const swatch = (key: string) => {
  const p = PALETTES[key];
  return [p.wallDim, p.tubeA, p.tubeB, p.paper];
};

export const meta: TemplateMeta = {
  key: "birthday-neon",
  occasion: "BIRTHDAY",
  name: "Neon Night",
  description:
    "A custom neon sign of the name and the big number on a coloured brick wall that flickers on when the page opens, followed by flyer-style party details and a guest list to sign.",
  sections: ALL_SECTIONS,
  palettes: [
    { key: "hot-pink", label: "Hot pink", swatch: swatch("hot-pink") },
    { key: "electric", label: "Electric", swatch: swatch("electric") },
    { key: "sunset", label: "Sunset", swatch: swatch("sunset") },
  ],
  sortOrder: 10,
};
