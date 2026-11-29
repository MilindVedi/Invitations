import { demoPhoto, demoSite, dayIn, inDays } from "../kit/demo";
import type { ViewableSite } from "../kit/types";
import { meta } from "./meta";

/**
 * Sample site for /templates/anniversary-cinema/preview: Suresh and Lata
 * Deshpande of Dadar, twenty-five years married, an evening at a heritage club
 * in Fort and a family brunch the next morning.
 */
export function demo(): ViewableSite {
  return demoSite(
    meta,
    {
      schemaVersion: 1,
      hero: {
        title: "Suresh & Lata",
        subtitle: "celebrate their silver wedding anniversary",
        milestone: "25",
        coverMediaId: "cover",
      },
      hosts: [
        { name: "Aarav & Isha", role: "Their children" },
        { name: "Kusum Deshpande, Aaji", role: "With the blessings of" },
      ],
      message:
        "Twenty-five years ago, in a crowded hall in Dadar, Suresh forgot which way to walk around the fire and Lata laughed through all seven pheras. They have been laughing ever since. Come and spend an evening with the people who wrote the story with them.",
      events: [
        {
          id: "dinner",
          name: "Anniversary dinner",
          startsAt: inDays(42, "19:30"),
          endsAt: inDays(42, "23:00"),
          venueName: "The Bombay Gymkhana",
          address: "Mahatma Gandhi Road, Azad Maidan, Fort, Mumbai 400001",
          dressCode: "Black tie, or your best silk",
          notes: "Valet parking at the Gymkhana gate. Old songs, older friends.",
        },
        {
          id: "brunch",
          name: "Family brunch",
          startsAt: inDays(43, "11:30"),
          endsAt: inDays(43, "14:00"),
          venueName: "The Deshpande home",
          address: "Keluskar Road, Shivaji Park, Dadar West, Mumbai 400028",
          notes: "Just family and the old Dadar gang. Lata is making puran poli.",
        },
      ],
      story: [
        {
          title: "The wedding",
          date: "January 2002",
          text: "A hall in Dadar, three hundred guests, and a groom who walked the wrong way round the fire.",
          mediaId: "s1",
        },
        {
          title: "The first home",
          date: "2004",
          text: "One room in Matunga, a Bajaj scooter, and a typewriter Lata still refuses to give away.",
          mediaId: "s2",
        },
        {
          title: "Aarav, then Isha",
          date: "2007 & 2010",
          text: "Sleepless nights, school runs, and Sunday matinees at Plaza with four tickets and one tub of popcorn.",
          mediaId: "s3",
        },
        {
          title: "Today",
          date: "2027",
          text: "Still on the same bench at Shivaji Park every evening, still arguing about whose turn it is to buy the bhutta.",
          mediaId: "s4",
        },
      ],
      gallery: ["g1", "g2", "g3", "g4", "g5"],
      rsvp: { enabled: true, deadline: dayIn(28), note: "Tell us how many seats to keep for you." },
      contacts: [
        { name: "Aarav Deshpande", phone: "+91 98200 00000", label: "Their son" },
        { name: "Isha Deshpande", phone: "+91 98670 00000", label: "Their daughter" },
      ],
      compliments: {
        names: ["Mama & Mami — Vijay & Sunanda Joshi, Nashik", "The Kulkarni family, Pune", "Nilesh & Gauri Paranjape, Thane", "The old Dadar gang"],
      },
      theme: { palette: "regal" },
      hiddenSections: [],
    },
    {
      cover: demoPhoto("couple-bench"),
      s1: demoPhoto("old-letters"),
      s2: demoPhoto("typewriter"),
      s3: demoPhoto("vintage-camera"),
      s4: demoPhoto("piano-hands"),
      g1: demoPhoto("vintage-car"),
      g2: demoPhoto("street-lamps"),
      g3: demoPhoto("clock"),
      g4: demoPhoto("chai-cups"),
      g5: demoPhoto("string-lights-lane"),
    },
  );
}
