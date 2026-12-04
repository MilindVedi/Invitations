import { dayIn, demoPhoto, demoSite, inDays } from "../kit/demo";
import type { ViewableSite } from "../kit/types";
import { meta } from "./meta";

/**
 * Sample site for /templates/wedding-banarasi/preview: a three-day Hindu
 * wedding in Varanasi — haldi and mehendi at the bride's family haveli, the
 * sangeet on a ghat-side terrace, the baraat and pheras, then the reception.
 */
export function demo(): ViewableSite {
  return demoSite(
    meta,
    {
      schemaVersion: 1,
      hero: {
        title: "Aditi & Shaurya",
        subtitle: "are getting married",
        invocation: "॥ श्री गणेशाय नमः ॥",
        coverMediaId: "cover",
      },
      hosts: [
        { name: "Aditi", role: "Bride" },
        { name: "Shaurya", role: "Groom" },
        { name: "Smt. Rekha & Shri Alok Mishra", role: "Parents of the bride" },
        { name: "Smt. Nandini & Shri Vikram Singh Rathore", role: "Parents of the groom" },
      ],
      message:
        "With the blessings of Kashi Vishwanath and of our elders, we request the pleasure of your company as our children begin their life together. Come for the pheras, stay for the kachori-sabzi.",
      events: [
        {
          id: "haldi",
          name: "Haldi",
          startsAt: inDays(46, "10:00"),
          endsAt: inDays(46, "13:00"),
          venueName: "Mishra Haveli",
          address: "Assi Ghat Road, Varanasi, Uttar Pradesh",
          dressCode: "Yellow, and clothes you don’t mind staining",
        },
        {
          id: "mehendi-sangeet",
          name: "Mehendi & Sangeet",
          startsAt: inDays(46, "18:30"),
          endsAt: inDays(46, "23:30"),
          venueName: "Ganga View Terrace",
          address: "Dashashwamedh Ghat, Varanasi, Uttar Pradesh",
          dressCode: "Festive colours",
          notes: "Mehendi from 6:30. The family performances begin at 8 — you have been warned.",
        },
        {
          id: "baraat-pheras",
          name: "Baraat & Pheras",
          startsAt: inDays(47, "19:00"),
          venueName: "Taj Nadesar Palace",
          address: "Nadesar, Varanasi, Uttar Pradesh",
          dressCode: "Traditional",
          notes: "The baraat leaves the gate at 7. Pheras at the muhurat, 11:40 pm.",
        },
        {
          id: "reception",
          name: "Reception",
          startsAt: inDays(48, "19:30"),
          venueName: "BrijRama Palace",
          address: "Darbhanga Ghat, Varanasi, Uttar Pradesh",
          dressCode: "Evening formal",
        },
      ],
      story: [
        {
          title: "Two letters, one address",
          date: "Lucknow, 2018",
          text: "Their college mail kept arriving at each other’s rooms. By the fourth wrong envelope, they started delivering it in person.",
          mediaId: "s1",
        },
        {
          title: "Tea that went cold",
          date: "Monsoon, 2021",
          text: "A rainy afternoon in Hazratganj, two cups of chai and a conversation long enough to forget them both.",
          mediaId: "s2",
        },
        {
          title: "The question on the terrace",
          date: "Dev Deepawali, 2025",
          text: "A million diyas on the ghats, and one very nervous man who forgot his speech.",
          mediaId: "s3",
        },
      ],
      gallery: ["g1", "g2", "g3", "g4", "g5", "g6"],
      rsvp: { enabled: true, deadline: dayIn(28), note: "It helps us plan the seating and the shehnai’s stamina." },
      contacts: [
        { name: "Kartik Mishra", phone: "+91 94150 00000", label: "Brother of the bride" },
        { name: "Devika Rathore", phone: "+91 98290 00000", label: "Cousin of the groom" },
      ],
      compliments: {
        names: [
          "Dada–Dadi: Shri Ramesh & Smt. Kamla Mishra",
          "Nana–Nani: Shri Hariprasad & Smt. Savitri Tiwari",
          "Mishra parivar, Varanasi",
          "Rathore parivar, Jaipur",
          "Chachu–Chachi: Anurag & Pooja Mishra, Pune",
        ],
      },
      theme: { palette: "lal" },
      hiddenSections: [],
    },
    {
      cover: demoPhoto("couple-night"),
      s1: demoPhoto("old-letters"),
      s2: demoPhoto("rose-tea"),
      s3: demoPhoto("string-lights-terrace"),
      g1: demoPhoto("firework-gold"),
      g2: demoPhoto("red-blossoms"),
      g3: demoPhoto("sparkler-hands"),
      g4: demoPhoto("table-spread"),
      g5: demoPhoto("string-lights-lane"),
      g6: demoPhoto("coral-flowers"),
    },
  );
}
