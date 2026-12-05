import { dayIn, demoPhoto, demoSite, inDays } from "../kit/demo";
import type { ViewableSite } from "../kit/types";
import { meta } from "./meta";

/**
 * Sample site for /templates/engagement-anguthi/preview: an evening ring
 * ceremony in Bengaluru with dinner on the terrace after — an urban couple,
 * two families, nothing community-specific.
 */
export function demo(): ViewableSite {
  return demoSite(
    meta,
    {
      schemaVersion: 1,
      hero: {
        title: "Naina & Arjun",
        subtitle: "are exchanging rings",
        coverMediaId: "cover",
      },
      hosts: [
        { name: "Naina", role: "Bride-to-be" },
        { name: "Arjun", role: "Groom-to-be" },
        { name: "Mr Suresh & Mrs Kavita Rao", role: "Parents of the bride" },
        { name: "Mr Anil & Mrs Ritu Mehra", role: "Parents of the groom" },
      ],
      message:
        "Two families, one evening and a pair of rings. We would love you to be there when Naina and Arjun make it official.",
      events: [
        {
          id: "ring-ceremony",
          name: "Ring Ceremony",
          startsAt: inDays(42, "18:00"),
          endsAt: inDays(42, "19:30"),
          venueName: "The Glasshouse, Taj West End",
          address: "Race Course Road, Bengaluru, Karnataka",
          dressCode: "Evening wear in soft pastels",
          notes: "The rings are exchanged at 6:30 sharp — do come a little early.",
        },
        {
          id: "dinner",
          name: "Dinner on the Terrace",
          startsAt: inDays(42, "20:00"),
          venueName: "The Terrace, Taj West End",
          address: "Race Course Road, Bengaluru, Karnataka",
        },
      ],
      story: [
        {
          title: "A borrowed umbrella",
          date: "Bengaluru, 2020",
          text: "A June downpour outside a bookshop on Church Street. He offered half an umbrella; she kept it for a week.",
          mediaId: "s1",
        },
        {
          title: "Sunday filter coffee",
          date: "Every week since",
          text: "The same corner table, the same two tumblers, and plans that kept getting longer.",
          mediaId: "s2",
        },
        {
          title: "The question",
          date: "Pondicherry, 2026",
          text: "On the pier at dusk, with a ring he had carried in his pocket for three days.",
          mediaId: "s3",
        },
      ],
      gallery: ["g1", "g2", "g3", "g4", "g5", "g6"],
      rsvp: { enabled: true, deadline: dayIn(28), note: "Let us know by then so we can set a place for you." },
      contacts: [
        { name: "Meghna Rao", phone: "+91 98450 00000", label: "Sister of the bride" },
        { name: "Kunal Mehra", phone: "+91 99860 00000", label: "Brother of the groom" },
      ],
      compliments: {
        names: ["The Rao family, Bengaluru", "The Mehra family, New Delhi", "Ajji & Thatha", "Nani & Nanaji"],
      },
      theme: { palette: "champagne" },
      hiddenSections: [],
    },
    {
      cover: demoPhoto("couple-night"),
      s1: demoPhoto("street-lamps"),
      s2: demoPhoto("terracotta-coffee"),
      s3: demoPhoto("pier-pink-dusk"),
      g1: demoPhoto("light-ring"),
      g2: demoPhoto("rose-tea"),
      g3: demoPhoto("sparkler-hands"),
      g4: demoPhoto("string-lights-terrace"),
      g5: demoPhoto("calla-lily"),
      g6: demoPhoto("heart-hands-sunset"),
    },
  );
}
