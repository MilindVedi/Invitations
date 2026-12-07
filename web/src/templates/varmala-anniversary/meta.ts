import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";

export const meta: TemplateMeta = {
  key: "anniversary-varmala",
  occasion: "ANNIVERSARY",
  name: "Varmala",
  description:
    "Renewing the vows for a silver or golden jubilee: two fresh flower garlands swing in from either side and settle around the couple’s names, with the children’s compliments, the day’s programme and photos from then and now.",
  sections: ALL_SECTIONS,
  palettes: [
    { key: "suvarna", label: "Golden jubilee: rajnigandha & gold", swatch: ["#6B1322", "#FFF9EC", "#EFAE2A", "#EBC46C"] },
    { key: "genda", label: "Marigold & rose on green", swatch: ["#163A2D", "#EE7A1F", "#C4213F", "#F2B648"] },
    { key: "chandi", label: "Silver jubilee: rose & silver", swatch: ["#ECEAEF", "#D3496E", "#9A9CA6", "#2B2135"] },
  ],
  sortOrder: 50,
};
