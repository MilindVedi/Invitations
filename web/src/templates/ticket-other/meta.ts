import type { TemplateMeta } from "../kit/types";
import { ALL_SECTIONS } from "../kit/types";

export const meta: TemplateMeta = {
  key: "other-ticket",
  occasion: "OTHER",
  name: "Ticket",
  description:
    "An old cardboard railway ticket for any get-together — it slides out of the booking window’s dating press, the date thunks into it and the TC clips it: from your home, to the party.",
  sections: ALL_SECTIONS,
  palettes: [
    { key: "second", label: "Second-class buff", swatch: ["#6E2A22", "#E7D2A0", "#F3C45A", "#5A3A8C"] },
    { key: "first", label: "First-class green", swatch: ["#E4E8D8", "#7DB487", "#24613F", "#24392D"] },
    { key: "platform", label: "Platform at night", swatch: ["#142038", "#EBC3BA", "#F4BE4F", "#3F2A78"] },
  ],
  sortOrder: 12,
};
