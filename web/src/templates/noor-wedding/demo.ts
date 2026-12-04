import { dayIn, demoPhoto, demoSite, inDays } from "../kit/demo";
import type { ViewableSite } from "../kit/types";
import { meta } from "./meta";

/**
 * Sample site for /templates/wedding-noor/preview: a Hyderabadi wedding over
 * three evenings — mehndi at home, the nikah after Maghrib, the walima the
 * next night. The invocation is left to the owner; the sample shows where one
 * would sit, written in English.
 */
export function demo(): ViewableSite {
  return demoSite(
    meta,
    {
      schemaVersion: 1,
      hero: {
        title: "Ayesha & Zayan",
        subtitle: "invite you to celebrate their nikah",
        invocation: "Bismillah",
        coverMediaId: "cover",
      },
      hosts: [
        { name: "Ayesha", role: "Bride" },
        { name: "Zayan", role: "Groom" },
        { name: "Mr & Mrs Imran Siddiqui", role: "Parents of the bride" },
        { name: "Mr & Mrs Farhan Qureshi", role: "Parents of the groom" },
      ],
      message:
        "With gratitude for every blessing that brought them together, our families request the honour of your presence as Ayesha and Zayan begin their life together. Your company and your duas would mean the world to us.",
      events: [
        {
          id: "mehndi",
          name: "Mehndi",
          startsAt: inDays(46, "18:00"),
          endsAt: inDays(46, "22:30"),
          venueName: "The Siddiqui residence",
          address: "Road No. 12, Banjara Hills, Hyderabad, Telangana",
          dressCode: "Greens and yellows",
          notes: "Henna from six; dinner and dholak after.",
        },
        {
          id: "nikah",
          name: "Nikah",
          startsAt: inDays(47, "19:30"),
          endsAt: inDays(47, "23:00"),
          venueName: "Taj Falaknuma Palace",
          address: "Engine Bowli, Falaknuma, Hyderabad, Telangana",
          dressCode: "Traditional; sherwanis and shararas welcome",
          notes: "The nikah begins after Maghrib. Dinner follows.",
        },
        {
          id: "walima",
          name: "Walima",
          startsAt: inDays(48, "20:00"),
          venueName: "Novotel Convention Centre",
          address: "HITEC City, Hyderabad, Telangana",
          dressCode: "Evening formal",
        },
      ],
      story: [
        {
          title: "A borrowed umbrella",
          date: "Charminar, monsoon 2020",
          text: "He lent it to a stranger in the rain and spent a month working out how to ask for it back.",
          mediaId: "s1",
        },
        {
          title: "Irani chai, every Sunday",
          date: "2021 – 2025",
          text: "Osmania biscuits, the same corner table, and conversations that never quite finished.",
          mediaId: "s2",
        },
        {
          title: "Both families, one dastarkhwan",
          date: "Eid, 2026",
          text: "Biryani for forty, and the question asked over dessert.",
        },
      ],
      gallery: ["g1", "g2", "g3", "g4", "g5", "g6"],
      rsvp: { enabled: true, deadline: dayIn(30), note: "Kindly reply so we can plan the seating for each evening." },
      contacts: [
        { name: "Sana Siddiqui", phone: "+91 98490 00000", label: "Sister of the bride" },
        { name: "Faisal Qureshi", phone: "+91 99080 00000", label: "Brother of the groom" },
      ],
      compliments: {
        names: [
          "Dada–Dadi: Mr & Mrs Abdul Rahim Qureshi",
          "Nana–Nani: Mr & Mrs Shafiq Ahmed",
          "The Siddiqui family, Hyderabad",
          "The Qureshi family, Lucknow",
          "Khala–Khalu: Rukhsana & Javed Ali, Dubai",
        ],
      },
      theme: { palette: "zumurrud" },
      hiddenSections: [],
    },
    {
      cover: demoPhoto("couple-night"),
      s1: demoPhoto("street-lamps"),
      s2: demoPhoto("chai-cups"),
      g1: demoPhoto("string-lights-terrace"),
      g2: demoPhoto("light-ring"),
      g3: demoPhoto("sparkler-hands"),
      g4: demoPhoto("table-spread"),
      g5: demoPhoto("milky-way"),
      g6: demoPhoto("firework-gold"),
    },
  );
}
