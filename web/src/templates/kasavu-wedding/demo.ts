import { dayIn, demoPhoto, demoSite, inDays } from "../kit/demo";
import type { ViewableSite } from "../kit/types";
import { meta } from "./meta";

/**
 * Sample site for /templates/wedding-kasavu/preview: a small Kochi wedding —
 * a mehendi evening by the backwaters, the muhurtham the next morning, and a
 * reception that night.
 */
export function demo(): ViewableSite {
  return demoSite(
    meta,
    {
      schemaVersion: 1,
      hero: {
        title: "Devika & Nikhil",
        subtitle: "are getting married",
        coverMediaId: "cover",
      },
      hosts: [
        { name: "Devika", role: "Bride" },
        { name: "Nikhil", role: "Groom" },
        { name: "Suresh Menon & Latha Menon", role: "Parents of the bride" },
        { name: "Rajan Nair & Indira Nair", role: "Parents of the groom" },
      ],
      message:
        "Two families, one unhurried morning in Kochi. We would love to have you with us as Devika and Nikhil begin their life together.",
      events: [
        {
          id: "mehendi",
          name: "Mehendi evening",
          startsAt: inDays(54, "17:30"),
          endsAt: inDays(54, "21:30"),
          venueName: "The Backwater House",
          address: "Panangad, Kochi, Kerala",
          dressCode: "Easy and bright",
          notes: "Henna on the lawn, music after dark.",
        },
        {
          id: "wedding",
          name: "Wedding",
          startsAt: inDays(55, "10:40"),
          endsAt: inDays(55, "11:30"),
          venueName: "Bolgatty Palace",
          address: "Mulavukad, Kochi, Kerala",
          dressCode: "Kasavu, set-mundu or anything in ivory",
          notes: "Lunch is served right after the ceremony.",
        },
        {
          id: "reception",
          name: "Reception",
          startsAt: inDays(55, "19:00"),
          venueName: "Grand Hyatt Bolgatty",
          address: "Mulavukad, Kochi, Kerala",
          dressCode: "Evening formal",
        },
      ],
      story: [
        {
          title: "Two seats on the Kochi ferry",
          date: "Fort Kochi, 2019",
          text: "He gave up the window seat. She has been reminding him of it ever since.",
          mediaId: "s1",
        },
        {
          title: "Chai, then more chai",
          date: "Bengaluru, 2022",
          text: "Long evenings after work that somehow always ended at the same tea stall.",
          mediaId: "s2",
        },
        {
          title: "A yes at sunset",
          date: "Marari beach, 2026",
          text: "No ring box, no plan. Just the question, asked while the light lasted.",
          mediaId: "s3",
        },
      ],
      gallery: ["g1", "g2", "g3", "g4", "g5", "g6"],
      rsvp: { enabled: true, deadline: dayIn(35), note: "It helps us plan the seating and the sadya." },
      contacts: [
        { name: "Arun Menon", phone: "+91 98470 00000", label: "Brother of the bride" },
        { name: "Anjana Nair", phone: "+91 94470 00000", label: "Sister of the groom" },
      ],
      compliments: {
        names: ["Ammamma & Appooppan, Thrissur", "The Menon family, Kochi", "The Nair family, Kottayam", "Friends from Bengaluru"],
      },
      theme: { palette: "kasavu" },
      hiddenSections: [],
    },
    {
      cover: demoPhoto("couple-bench"),
      s1: demoPhoto("harbour-boats"),
      s2: demoPhoto("chai-cups"),
      s3: demoPhoto("beach-sunset"),
      g1: demoPhoto("palms"),
      g2: demoPhoto("water-lily"),
      g3: demoPhoto("beach-path"),
      g4: demoPhoto("string-lights-terrace"),
      g5: demoPhoto("sunset-sea"),
      g6: demoPhoto("white-house-sea"),
    },
  );
}
