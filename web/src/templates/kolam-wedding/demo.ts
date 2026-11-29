import { dayIn, demoPhoto, demoSite, inDays } from "../kit/demo";
import type { ViewableSite } from "../kit/types";
import { meta } from "./meta";

/** Sample site for /templates/wedding-kolam/preview: a Tamil wedding in Kumbakonam. */
export function demo(): ViewableSite {
  return demoSite(
    meta,
    {
      schemaVersion: 1,
      hero: {
        title: "Aravind & Meenakshi",
        subtitle: "are getting married",
        invocation: "ஸ்ரீ ராம ஜெயம்",
        coverMediaId: "cover",
      },
      hosts: [
        { name: "Aravind", role: "Groom" },
        { name: "Meenakshi", role: "Bride" },
        { name: "Smt. Kamala & Shri S. Raghavan", role: "Parents of the groom, Kumbakonam" },
        { name: "Smt. Padma & Shri N. Sundaram", role: "Parents of the bride, Mylapore" },
      ],
      message:
        "With the blessings of Lord Venkateswara and of our elders, we invite you and your family to the wedding of our children. Come for the muhurtham, stay for the feast.",
      events: [
        {
          id: "nichayathartham",
          name: "Nichayathartham",
          startsAt: inDays(58, "16:30"),
          endsAt: inDays(58, "18:30"),
          venueName: "Sri Sarangapani Kalyana Mahal",
          address: "Big Street, Kumbakonam, Tamil Nadu 612001",
          dressCode: "Traditional",
        },
        {
          id: "reception",
          name: "Reception",
          startsAt: inDays(58, "19:00"),
          endsAt: inDays(58, "22:00"),
          venueName: "Sri Sarangapani Kalyana Mahal",
          address: "Big Street, Kumbakonam, Tamil Nadu 612001",
          notes: "Nadaswaram from 7 pm, dinner on banana leaf from 8.",
        },
        {
          id: "muhurtham",
          name: "Muhurtham",
          startsAt: inDays(59, "07:30"),
          endsAt: inDays(59, "09:00"),
          venueName: "Sri Sarangapani Kalyana Mahal",
          address: "Big Street, Kumbakonam, Tamil Nadu 612001",
          dressCode: "Silk — veshti and pattu podavai",
          notes: "Please be seated by 7:15 am. Breakfast is served after the thaali is tied.",
        },
      ],
      story: [
        {
          title: "A December kutcheri",
          date: "Margazhi, 2021",
          text: "Two seats apart at the Music Academy, one shared programme sheet, and an argument about Kalyani that is still going.",
        },
        {
          title: "Coffee, every Sunday",
          date: "2022 – 2025",
          text: "Degree coffee at a Mylapore mess became a weekly habit neither of them wanted to break.",
          mediaId: "s1",
        },
        {
          title: "The families meet",
          date: "Thai, 2026",
          text: "Over a banana-leaf lunch in Kumbakonam the horoscopes matched — and so did the appetites.",
          mediaId: "s2",
        },
      ],
      gallery: ["g1", "g2", "g3", "g4", "g5", "g6"],
      rsvp: { enabled: true, deadline: dayIn(40), note: "It helps us plan the feast." },
      contacts: [
        { name: "Ramesh Raghavan", phone: "+91 98410 00000", label: "Brother of the groom" },
        { name: "Lalitha Sundaram", phone: "+91 94440 00000", label: "Aunt of the bride" },
      ],
      compliments: {
        names: [
          "Thatha–Paati: S. Venkataraman & Kamala Venkataraman",
          "Srinivasan family, Mylapore",
          "Natarajan family, Thanjavur",
          "Iyengar family, Srirangam",
        ],
      },
      theme: { palette: "kanjeevaram" },
      hiddenSections: [],
    },
    {
      cover: demoPhoto("old-wooden-door"),
      s1: demoPhoto("chai-cups"),
      s2: demoPhoto("table-spread"),
      g1: demoPhoto("water-lily"),
      g2: demoPhoto("red-blossoms"),
      g3: demoPhoto("string-lights-lane"),
      g4: demoPhoto("calla-lily"),
      g5: demoPhoto("palms"),
      g6: demoPhoto("yellow-doorway"),
    },
  );
}
