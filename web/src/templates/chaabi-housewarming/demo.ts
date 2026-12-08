import type { InvitationContent } from "@/lib/api/types";
import { dayIn, demoPhoto, demoSite, inDays } from "../kit/demo";
import type { ViewableSite } from "../kit/types";
import { meta } from "./meta";

/**
 * Sample site for /templates/housewarming-chaabi/preview: Nandini and Arjun
 * have the keys to their first flat in Bengaluru, so there is a small
 * Ganapathi homam in the morning and a house party for friends that evening.
 */
export function demo(): ViewableSite {
  const address = "Flat 3B, Kaveri Residency, 9th Cross, Indiranagar, Bengaluru 560038";
  const content: InvitationContent = {
    schemaVersion: 1,
    hero: {
      title: "Nandini & Arjun",
      subtitle: "finally have the keys to their first home",
      invocation: "॥ श्री गणेशाय नमः ॥",
      coverMediaId: "cover",
    },
    hosts: [
      { name: "Nandini Rao", role: "Partner" },
      { name: "Arjun Menon", role: "Partner" },
      { name: "Suresh & Latha Rao", role: "Nandini’s parents" },
      { name: "Gopinath & Meera Menon", role: "Arjun’s parents" },
    ],
    message:
      "Seven years of rented rooms, one landlord who never fixed the geyser and a very patient bank manager later, the key is ours. Come and see the place before we fill it with furniture we argue about.",
    events: [
      {
        id: "homam",
        name: "Griha Pravesha & Ganapathi Homam",
        startsAt: inDays(26, "07:30"),
        endsAt: inDays(26, "10:30"),
        venueName: "Flat 3B, our new home",
        address,
        dressCode: "Traditional, nothing too fussy",
        notes: "The homam begins at 7:30 sharp. Breakfast on banana leaves right after.",
      },
      {
        id: "party",
        name: "House party",
        startsAt: inDays(26, "19:00"),
        endsAt: inDays(26, "23:00"),
        venueName: "The terrace, Kaveri Residency",
        address,
        notes: "Bring nothing but an appetite. If you must, a plant.",
      },
    ],
    story: [
      {
        title: "Thirty-one viewings",
        date: "Most of 2025",
        text: "Too dark, too far, too expensive, and one with a bathroom you had to walk through the kitchen to reach.",
      },
      {
        title: "The one with the window seat",
        date: "March 2026",
        text: "Nandini sat in it and refused to get up until Arjun said yes.",
        mediaId: "s1",
      },
      {
        title: "Two keys on a brass ring",
        date: "November 2026",
        text: "The builder handed them over with a box of Mysore pak. We have not let go of either since.",
        mediaId: "s2",
      },
    ],
    gallery: ["g1", "g2", "g3", "g4", "g5"],
    rsvp: { enabled: true, deadline: dayIn(18), note: "So we know how many banana leaves to buy." },
    contacts: [
      { name: "Arjun Menon", phone: "+91 98450 00000", label: "Directions and parking" },
      { name: "Nandini Rao", phone: "+91 99000 00000", label: "Everything else" },
    ],
    compliments: {
      names: ["Ajji & Thatha, Mysuru", "The Menon family, Thrissur", "Ravi Mama & family, Chennai", "Everyone at Kaveri Residency"],
    },
    theme: { palette: "peetal" },
    hiddenSections: [],
  };

  return demoSite(meta, content, {
    cover: demoPhoto("yellow-doorway"),
    s1: demoPhoto("cafe-plants"),
    s2: demoPhoto("old-wooden-door"),
    g1: demoPhoto("dining-room"),
    g2: demoPhoto("chai-cups"),
    g3: demoPhoto("string-lights-terrace"),
    g4: demoPhoto("cosy-mug"),
    g5: demoPhoto("table-spread"),
  });
}
