import { dayIn, demoPhoto, demoSite, inDays } from "../kit/demo";
import type { ViewableSite } from "../kit/types";
import { meta } from "./meta";

/**
 * Sample site for /templates/babyshower-knit/preview: Ananya & Rohan's godh
 * bharai on a winter afternoon in Chandigarh — Nani has been knitting since
 * the day she heard.
 */
export function demo(): ViewableSite {
  return demoSite(
    meta,
    {
      schemaVersion: 1,
      hero: {
        title: "Ananya & Rohan",
        subtitle: "are expecting their first little one",
        coverMediaId: "cover",
      },
      hosts: [
        { name: "Ananya", role: "Mom-to-be" },
        { name: "Rohan", role: "Dad-to-be" },
        { name: "Kamla & Surinder Bedi", role: "Nani & Nana-to-be" },
        { name: "Neelam & Vijay Arora", role: "Dadi & Dadu-to-be" },
      ],
      message:
        "Nani has been knitting since the day she heard, and the little one already has more sweaters than Rohan does. Before the baby arrives, come fill Ananya’s lap with blessings, and stay for gajar halwa in the winter sun.",
      events: [
        {
          id: "godh-bharai",
          name: "Godh Bharai & Lunch",
          startsAt: inDays(26, "12:00"),
          endsAt: inDays(26, "16:00"),
          venueName: "The Bedi House, back lawn",
          address: "House 214, Sector 9-C, Chandigarh 160009",
          dressCode: "Something warm — it’s an afternoon on the lawn",
          notes: "A small puja at noon, the godh bharai at one, then lunch and a lot of tea.",
        },
      ],
      story: [
        {
          title: "A winter wedding",
          date: "January 2024",
          text: "Rohan arrived for the pheras in a borrowed shawl. Nani noticed, and knitted him a muffler by spring.",
          mediaId: "s1",
        },
        {
          title: "The news",
          date: "Summer 2026",
          text: "We told everyone over chai on a Sunday. Nani bought six balls of wool the next morning.",
          mediaId: "s2",
        },
      ],
      gallery: ["g1", "g2", "g3", "g4", "g5"],
      rsvp: { enabled: true, deadline: dayIn(19), note: "So Nani knows how much halwa to make." },
      contacts: [
        { name: "Kamla Bedi", label: "Ananya’s mother", phone: "+91 98140 00000" },
        { name: "Vijay Arora", label: "Rohan’s father", phone: "+91 98720 00000" },
      ],
      compliments: {
        names: ["Mamaji & Mamiji — Harish & Renu Bedi, Ludhiana", "Bua — Sunita Khurana, Delhi", "The Sector 9 neighbours", "Ananya’s office gang"],
      },
      theme: { palette: "sarson" },
      hiddenSections: [],
    },
    {
      cover: demoPhoto("couple-bench"),
      s1: demoPhoto("string-lights-terrace"),
      s2: demoPhoto("chai-cups"),
      g1: demoPhoto("cosy-mug"),
      g2: demoPhoto("autumn-leaves"),
      g3: demoPhoto("cookies-flowers"),
      g4: demoPhoto("yellow-doorway"),
      g5: demoPhoto("table-spread"),
    },
  );
}
