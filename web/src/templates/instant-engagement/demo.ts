import { dayIn, demoPhoto, demoSite, inDays } from "../kit/demo";
import type { ViewableSite } from "../kit/types";
import { meta } from "./meta";

/**
 * Sample site for /templates/engagement-instant/preview: a Mumbai couple who
 * met at a pottery class — a ring ceremony on a Bandra rooftop and an
 * after-party the same night.
 */
export function demo(): ViewableSite {
  return demoSite(
    meta,
    {
      schemaVersion: 1,
      hero: {
        title: "Tara & Kabir",
        subtitle: "are getting engaged!",
        coverMediaId: "cover",
      },
      hosts: [
        { name: "Tara", role: "Bride-to-be" },
        { name: "Kabir", role: "Groom-to-be" },
        { name: "Nisha & Rohit Mehra", role: "Tara’s parents" },
        { name: "Farah & Arjun Rao", role: "Kabir’s parents" },
      ],
      message:
        "Five years, two cities, one very wobbly first pot. We’re making it official, and it wouldn’t count without you there. Come for the rings, stay for the dance floor.",
      events: [
        {
          id: "ring",
          name: "Ring Ceremony",
          startsAt: inDays(36, "17:30"),
          endsAt: inDays(36, "20:00"),
          venueName: "The Terrace at Pali Hill",
          address: "Pali Hill, Bandra West, Mumbai",
          dressCode: "Pastels, florals, comfy shoes",
          notes: "Sunset is at 6:10. Don’t be late for the photos!",
        },
        {
          id: "party",
          name: "After-party",
          startsAt: inDays(36, "21:00"),
          venueName: "Bonobo",
          address: "Kenilworth Mall, Bandra West, Mumbai",
          dressCode: "Anything you can dance in",
        },
      ],
      story: [
        {
          title: "The wobbly pot",
          date: "Bandra, 2021",
          text: "Saturday pottery class. Her bowl collapsed, his was worse. They laughed so hard the teacher moved them apart.",
          mediaId: "s1",
        },
        {
          title: "Goa, finally",
          date: "Monsoon, 2023",
          text: "Three years of “we should go to Goa” and then, one rainy August, they actually did.",
          mediaId: "s2",
        },
        {
          title: "She said yes",
          date: "Marine Drive, 2026",
          text: "He had a speech ready. He forgot all of it. It didn’t matter.",
          mediaId: "s3",
        },
      ],
      gallery: ["g1", "g2", "g3", "g4", "g5", "g6"],
      rsvp: { enabled: true, deadline: dayIn(24), note: "So we know how much cake to order." },
      contacts: [
        { name: "Ira Mehra", phone: "+91 98200 00000", label: "Tara’s sister" },
        { name: "Sameer Rao", phone: "+91 98670 00000", label: "Kabir’s brother" },
      ],
      compliments: {
        names: ["Nani & Nana, Pune", "The Mehra family", "The Rao family", "The Saturday pottery gang"],
      },
      theme: { palette: "kraft" },
      hiddenSections: [],
    },
    {
      cover: demoPhoto("heart-hands-sunset"),
      s1: demoPhoto("terracotta-coffee"),
      s2: demoPhoto("palms"),
      s3: demoPhoto("sunset-sea"),
      g1: demoPhoto("string-lights-terrace"),
      g2: demoPhoto("cafe-plants"),
      g3: demoPhoto("ferris-wheel"),
      g4: demoPhoto("sparkler-hands"),
      g5: demoPhoto("raspberries-pastel"),
      g6: demoPhoto("bokeh-street"),
    },
  );
}
