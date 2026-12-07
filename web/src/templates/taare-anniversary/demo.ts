import { dayIn, demoPhoto, demoSite, inDays } from "../kit/demo";
import type { ViewableSite } from "../kit/types";
import { meta } from "./meta";

/**
 * Sample site for /templates/anniversary-taare/preview: Meher and Kabir, five
 * years married, a dinner for their friends on a rooftop in Jaipur, the city
 * where they took their pheras.
 */
export function demo(): ViewableSite {
  return demoSite(
    meta,
    {
      schemaVersion: 1,
      hero: {
        title: "Meher & Kabir",
        subtitle: "five years under the same sky",
        milestone: "5",
        coverMediaId: "cover",
      },
      hosts: [
        { name: "Meher", role: "Wife" },
        { name: "Kabir", role: "Husband" },
      ],
      message:
        "Five years ago we took our pheras on a February night in Jaipur. We’ve gone back to the same city to say thank you to the friends who were there, and the ones who came later. Dinner, music, and a long look at the sky.",
      events: [
        {
          id: "rooftop",
          name: "Dinner on the rooftop",
          startsAt: inDays(45, "20:00"),
          endsAt: inDays(45, "23:30"),
          venueName: "The Terrace at Kanota House",
          address: "Narain Singh Road, Rambagh, Jaipur, Rajasthan",
          dressCode: "Something warm; it gets cold on the roof after ten",
          notes: "The lift goes to the fifth floor; take the stairs from there. Telescope on the terrace.",
        },
      ],
      story: [
        {
          title: "A power cut in Bandra",
          date: "Mumbai, 2017",
          text: "The lights went out at a friend’s party, so everyone went up to the roof. Kabir pointed out Orion. It was a satellite.",
        },
        {
          title: "Nine months of trains",
          date: "2019",
          text: "Mumbai to Jaipur and back, one shared playlist and a running argument about the window seat.",
        },
        {
          title: "Pheras under a February sky",
          date: "Jaipur, 2022",
          text: "The pandit ran forty minutes late. Nobody minded; the sky was clear and the band kept playing.",
        },
        {
          title: "Five years, one terrace",
          date: "Now",
          text: "A flat with a balcony, two plants still alive, and a telescope we finally learned to use.",
        },
      ],
      gallery: ["g1", "g2", "g3", "g4", "g5"],
      rsvp: { enabled: true, deadline: dayIn(30), note: "Tell us by then so we know how many places to set." },
      contacts: [{ name: "Tanvi Sethi", phone: "+91 98290 00000", label: "Meher’s sister" }],
      compliments: {
        names: ["The Bandra roof gang", "Sethi family, Jaipur", "Malhotra family, New Delhi"],
      },
      theme: { palette: "midnight" },
      hiddenSections: [],
    },
    {
      cover: demoPhoto("couple-night"),
      g1: demoPhoto("string-lights-terrace"),
      g2: demoPhoto("milky-way"),
      g3: demoPhoto("table-spread"),
      g4: demoPhoto("couple-bench"),
      g5: demoPhoto("sparkler-hands"),
    },
  );
}
