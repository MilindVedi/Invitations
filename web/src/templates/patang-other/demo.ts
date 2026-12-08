import type { InvitationContent } from "@/lib/api/types";
import { dayIn, demoPhoto, demoSite, inDays } from "../kit/demo";
import type { ViewableSite } from "../kit/types";
import { meta } from "./meta";

/** Sample site for /templates/other-patang/preview — Uttarayan on a terrace in Ahmedabad's old city. */
export function demo(): ViewableSite {
  const content: InvitationContent = {
    schemaVersion: 1,
    hero: {
      title: "Uttarayan on the Desai terrace",
      subtitle: "Kites from morning, undhiyu at lunch, lanterns after dark",
      invocation: "શુભ ઉત્તરાયણ",
      coverMediaId: "cover",
    },
    hosts: [
      { name: "Nirav & Hetal Desai", role: "Your hosts" },
      { name: "Kavya & Dev", role: "Chief kite-catchers" },
    ],
    message:
      "The manja is ready, the charkhis are wound and Ba has been making chikki since Sunday. Come up to the terrace, fly a few, lose a few, and stay till the lanterns go up.",
    events: [
      {
        id: "kites",
        name: "Kites on the terrace",
        startsAt: inDays(36, "09:00"),
        endsAt: inDays(36, "17:00"),
        venueName: "Desai House, the terrace",
        address: "Khadia, Ahmedabad, Gujarat",
        dressCode: "Comfortable, with a cap and sunglasses",
        notes: "Kites and manja are on us. Bring the children and your best kai po che.",
      },
      {
        id: "lanterns",
        name: "Lanterns and dinner",
        startsAt: inDays(36, "19:00"),
        endsAt: inDays(36, "22:30"),
        venueName: "Desai House, the terrace",
        address: "Khadia, Ahmedabad, Gujarat",
        notes: "Undhiyu, jalebi and sky lanterns once it is dark.",
      },
    ],
    story: [
      { title: "The first terrace", date: "1994", text: "Nirav’s grandfather flew from this roof before the pol had electricity.", mediaId: "s1" },
      { title: "Twenty kites a year", date: "2026", text: "We lose most of them by noon. Kavya keeps the score anyway." },
    ],
    gallery: ["g1", "g2", "g3", "g4", "g5"],
    rsvp: { enabled: true, deadline: dayIn(28), note: "So we know how much undhiyu (and manja) to get." },
    contacts: [
      { name: "Hetal Desai", phone: "+91 98250 00000", label: "Directions and parking" },
      { name: "Nirav Desai", phone: "+91 99090 00000", label: "Lost in the pol? Call me" },
    ],
    compliments: {
      names: ["Ba & Bapuji, Khadia", "The Shah family, Vadodara", "Friends from the Navrangpura society"],
    },
    theme: { palette: "uttarayan" },
    hiddenSections: [],
  };

  return demoSite(meta, content, {
    cover: demoPhoto("string-lights-terrace"),
    s1: demoPhoto("yellow-house"),
    g1: demoPhoto("pink-clouds"),
    g2: demoPhoto("table-spread"),
    g3: demoPhoto("chai-cups"),
    g4: demoPhoto("sparkler"),
    g5: demoPhoto("pink-cloud-dusk"),
  });
}
