import { dayIn, demoPhoto, demoSite, inDays } from "../kit/demo";
import type { ViewableSite } from "../kit/types";
import { meta } from "./meta";

/**
 * Sample site for /templates/housewarming-ubaal/preview: the Kulkarnis move
 * into a flat in Pune — vastu shanti at dawn, the griha pravesh and the first
 * milk at the muhurat, then lunch.
 */
export function demo(): ViewableSite {
  const address = "Flat 702, Shravan, Prabhat Road, Erandwane, Pune 411004";
  return demoSite(
    meta,
    {
      schemaVersion: 1,
      hero: {
        title: "The Kulkarni family",
        subtitle: "invite you to the griha pravesh of Shravan, our new home",
        invocation: "॥ श्री गणेशाय नमः ॥",
        coverMediaId: "cover",
      },
      hosts: [
        { name: "Mohan & Sunanda Kulkarni" },
        { name: "Aniket & Pallavi", role: "with little Ira" },
      ],
      message:
        "Eleven years of renting, two cities and more cartons than we care to count — and now a kitchen of our own. Come watch the milk boil over, stay for puran poli, and bless the house before it fills up with our clutter.",
      events: [
        {
          id: "vastu",
          name: "Vastu shanti puja",
          startsAt: inDays(32, "07:30"),
          endsAt: inDays(32, "09:00"),
          venueName: "Shravan, Flat 702",
          address,
          notes: "Family and a few early risers. Chai will be ready.",
        },
        {
          id: "pravesh",
          name: "Griha pravesh",
          startsAt: inDays(32, "09:20"),
          endsAt: inDays(32, "11:00"),
          venueName: "Shravan, Flat 702",
          address,
          dressCode: "Traditional, anything bright",
          notes: "The muhurat is 9:20 am — we step in, then the first milk goes on the stove.",
        },
        {
          id: "lunch",
          name: "Lunch",
          startsAt: inDays(32, "12:30"),
          endsAt: inDays(32, "15:00"),
          venueName: "Shravan, Flat 702",
          address,
          notes: "Puran poli, masale bhaat and Sunanda aaji’s aamras.",
        },
      ],
      story: [
        {
          title: "Eleven years of rent",
          date: "Mumbai and Pune, 2015 – 2025",
          text: "Five flats, four landlords and one memorable leak over the dining table.",
        },
        {
          title: "The one with the window",
          date: "March 2025",
          text: "Pallavi stood at the kitchen window, looked at the gulmohar outside and stopped negotiating.",
          mediaId: "s1",
        },
        {
          title: "The keys",
          date: "This winter",
          text: "Two keys on a red thread, handed over with a box of pedhe.",
        },
      ],
      gallery: ["g1", "g2", "g3", "g4", "g5"],
      rsvp: { enabled: true, deadline: dayIn(24), note: "So we know how much puran to make." },
      contacts: [
        { name: "Aniket Kulkarni", phone: "+91 98220 00000", label: "For directions and parking" },
        { name: "Pallavi Kulkarni", phone: "+91 98900 00000" },
      ],
      compliments: {
        names: ["Joshi family, Nashik", "Deshpande family, Mumbai", "The Prabhat Road building society", "Ira’s gang from Shishuvihar"],
      },
      theme: { palette: "pital" },
      hiddenSections: [],
    },
    {
      cover: demoPhoto("yellow-house"),
      s1: demoPhoto("cafe-plants"),
      g1: demoPhoto("dining-room"),
      g2: demoPhoto("chai-cups"),
      g3: demoPhoto("cosy-mug"),
      g4: demoPhoto("table-spread"),
      g5: demoPhoto("yellow-doorway"),
    },
  );
}
