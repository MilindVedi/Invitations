import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";

export const meta: TemplateMeta = {
  key: "anniversary-taare",
  occasion: "ANNIVERSARY",
  name: "Taare",
  description:
    "A printed star chart of the night sky over your city: lines join the stars into your two initials, the place and date are set like an atlas plate, and your years together wax like the moon.",
  sections: ALL_SECTIONS,
  palettes: [
    { key: "midnight", label: "Midnight indigo & gold", swatch: ["#131A3A", "#F4C66A", "#F3EAD3", "#EBA59B"] },
    { key: "dusk", label: "Dusk violet & apricot", swatch: ["#2A1C48", "#F6B77C", "#F8EADF", "#F08FA0"] },
    { key: "chart", label: "Printed chart: navy on paper", swatch: ["#EEE8D8", "#17244F", "#A02C48", "#45507A"] },
  ],
  sortOrder: 40,
};
