import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";
import { PALETTES } from "./config";

const swatch = (key: string) => {
  const p = PALETTES[key];
  return [p.stock, p.foil.stops[1], p.print, p.paper];
};

export const meta: TemplateMeta = {
  key: "birthday-scratch",
  occasion: "BIRTHDAY",
  name: "Scratch Card",
  description:
    "A lucky scratch card for a grown-up birthday: guests scratch off the foil to win an evening with the birthday person, then read how to claim it in the small print.",
  sections: ALL_SECTIONS,
  palettes: [
    { key: "pista", label: PALETTES.pista.label, swatch: swatch("pista") },
    { key: "rani", label: PALETTES.rani.label, swatch: swatch("rani") },
    { key: "holo", label: PALETTES.holo.label, swatch: swatch("holo") },
  ],
  sortOrder: 30,
};
