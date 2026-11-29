import type { InvitationContent } from "@/lib/api/types";
import { demoPhoto, demoSite, dayIn, inDays } from "../kit/demo";
import type { ViewableSite } from "../kit/types";
import { meta } from "./meta";

/** Sample site for /templates/housewarming-toran/preview — the Sharma family's griha pravesh. */
export function demo(): ViewableSite {
  const address = "Tower C, Aravali Greens, Sector 79, Gurugram, Haryana 122004";
  const content: InvitationContent = {
    schemaVersion: 1,
    hero: {
      title: "The Sharma family",
      subtitle: "invite you to the griha pravesh of their new home",
      invocation: "॥ श्री गणेशाय नमः ॥",
      coverMediaId: "cover",
    },
    hosts: [{ name: "Rakesh & Neelam Sharma" }, { name: "Aditi & Kabir" }],
    message:
      "After years of saving, forty-two flat viewings and one very long monsoon of paperwork, we finally have the keys. A house only becomes a home once the people we love have walked through its door — so come for the puja, stay for lunch, and bless our new beginning.",
    events: [
      {
        id: "puja",
        name: "Griha Pravesh Puja",
        startsAt: inDays(24, "09:15"),
        endsAt: inDays(24, "11:30"),
        venueName: "Flat 1204, our new home",
        address,
        dressCode: "Traditional, something bright",
        notes: "The muhurat is at 9:15 am. Come a little early so we can cross the threshold together.",
      },
      {
        id: "lunch",
        name: "Lunch",
        startsAt: inDays(24, "12:30"),
        endsAt: inDays(24, "15:30"),
        venueName: "The terrace, Tower C",
        address,
        notes: "Chhole, puri, kheer — and Neelam’s gajar halwa, the reason half of you are coming.",
      },
    ],
    story: [
      {
        title: "The search",
        date: "Spring 2025",
        text: "Forty-two flats, three cities’ worth of traffic and one broker who never picked up the phone.",
      },
      {
        title: "This one",
        date: "August 2025",
        text: "Neelam saw the morning light on the balcony and said “this one” before we had reached the kitchen.",
        mediaId: "s1",
      },
      {
        title: "The keys",
        date: "October 2026",
        text: "Kabir dropped them twice on the way home. We are keeping that a family secret.",
        mediaId: "s2",
      },
    ],
    gallery: ["g1", "g2", "g3", "g4", "g5", "g6"],
    rsvp: { enabled: true, deadline: dayIn(17), note: "So we know how many puris to fry." },
    contacts: [
      { name: "Kabir Sharma", phone: "+91 98110 00000", label: "Directions and parking" },
      { name: "Neelam Sharma", phone: "+91 98101 00000", label: "Anything else" },
    ],
    compliments: {
      names: ["Nana–Nani: Ramesh & Sunita Gupta, Jaipur", "The Malhotra family, Panchkula", "Vinod Chacha & family, Rohtak", "Your neighbours in Tower C"],
    },
    theme: { palette: "teak" },
    hiddenSections: [],
  };

  return demoSite(meta, content, {
    cover: demoPhoto("yellow-house"),
    s1: demoPhoto("yellow-doorway"),
    s2: demoPhoto("old-wooden-door"),
    g1: demoPhoto("dining-room"),
    g2: demoPhoto("chai-cups"),
    g3: demoPhoto("cafe-plants"),
    g4: demoPhoto("red-door"),
    g5: demoPhoto("terracotta-coffee"),
    g6: demoPhoto("cosy-mug"),
  });
}
