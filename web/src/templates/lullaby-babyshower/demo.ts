import { dayIn, demoPhoto, demoSite, inDays } from "../kit/demo";
import type { ViewableSite } from "../kit/types";
import { meta } from "./meta";

/**
 * Sample site for /templates/babyshower-lullaby/preview: Riya & Karan's godh
 * bharai in Pune, hosted by both sets of grandparents-to-be. The story is
 * written but hidden (hiddenSections) — the template supports it.
 */
export function demo(): ViewableSite {
  return demoSite(
    meta,
    {
      schemaVersion: 1,
      hero: {
        title: "Riya & Karan",
        subtitle: "are expecting a little one",
        coverMediaId: "cover",
      },
      hosts: [
        { name: "Riya", role: "Mom-to-be" },
        { name: "Karan", role: "Dad-to-be" },
        { name: "Meena & Rajiv Sethi", role: "Nani & Nana-to-be" },
        { name: "Sunita & Ashok Kapoor", role: "Dadi & Dadu-to-be" },
      ],
      message:
        "Riya’s cravings lately have been kairi and gulab jamun, often on the same plate. Before the little one arrives, we’d love to fill her lap with blessings — and yours would mean the world to us.",
      events: [
        {
          id: "godh-bharai",
          name: "Godh Bharai & Lunch",
          startsAt: inDays(24, "11:30"),
          endsAt: inDays(24, "15:30"),
          venueName: "The Banyan Courtyard",
          address: "Lane 6, North Main Road, Koregaon Park, Pune 411001",
          dressCode: "Soft pastels and comfortable shoes",
          notes: "A little puja at noon, then bangles and blessings for Riya, and a long lunch in the garden.",
        },
      ],
      story: [
        {
          title: "A December wedding",
          date: "Winter 2023",
          text: "Three days in Jalandhar, two very loud families, one very cold baraat.",
          mediaId: "s1",
        },
        {
          title: "The news",
          date: "Summer 2026",
          text: "We told our parents on one video call. Dadi heard first and cried the loudest.",
          mediaId: "s2",
        },
        {
          title: "Room for one more",
          date: "This autumn",
          text: "The spare room in Baner is lavender now. The moon mobile was Nani’s idea.",
          mediaId: "s3",
        },
      ],
      gallery: ["g1", "g2", "g3", "g4", "g5", "g6"],
      rsvp: { enabled: true, deadline: dayIn(17), note: "So we know how many plates (and bangles) to keep ready." },
      contacts: [
        { name: "Meena Sethi", label: "Riya’s mother", phone: "+91 98220 00000" },
        { name: "Ashok Kapoor", label: "Karan’s father", phone: "+91 97640 00000" },
      ],
      compliments: {
        names: ["Mamaji & Mamiji — Vikram & Pooja Sethi, Delhi", "Bua & Phuphaji — Neeta & Sandeep Malhotra, Ludhiana", "The Khanna family, Koregaon Park", "Riya’s college gang"],
      },
      theme: { palette: "dusk" },
      hiddenSections: ["story"],
    },
    {
      cover: demoPhoto("pink-clouds"),
      s1: demoPhoto("string-lights-terrace"),
      s2: demoPhoto("cosy-mug"),
      s3: demoPhoto("swings"),
      g1: demoPhoto("pink-cloud-dusk"),
      g2: demoPhoto("dandelion"),
      g3: demoPhoto("rose-tea"),
      g4: demoPhoto("cherry-blossom"),
      g5: demoPhoto("raspberries-pastel"),
      g6: demoPhoto("milky-way"),
    },
  );
}
