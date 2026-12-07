import { dayIn, demoPhoto, demoSite, inDays } from "../kit/demo";
import type { ViewableSite } from "../kit/types";
import { meta } from "./meta";

/**
 * Sample site for /templates/anniversary-varmala/preview: a Gujarati couple's
 * golden jubilee in Ahmedabad, hosted by their three children — a puja at home
 * in the morning, the garlands exchanged again in the evening, dinner after.
 */
export function demo(): ViewableSite {
  return demoSite(
    meta,
    {
      schemaVersion: 1,
      hero: {
        title: "Harshad & Kusum",
        subtitle: "Fifty years married, and still each other’s favourite person",
        invocation: "॥ श्री गणेशाय नमः ॥",
        milestone: "50",
        coverMediaId: "cover",
      },
      hosts: [
        { name: "Harshad", role: "Husband" },
        { name: "Kusum", role: "Wife" },
        { name: "Ketan, Nilesh & Hetal", role: "Their children" },
      ],
      message:
        "Fifty years ago Mummy and Pappa exchanged garlands under a small mandap in Khadia. This January they will do it again, and we would love you to be there to see it, to eat well, and to bless them once more.",
      events: [
        {
          id: "puja",
          name: "Satyanarayan Puja",
          startsAt: inDays(46, "10:00"),
          endsAt: inDays(46, "12:30"),
          venueName: "Patel Niwas",
          address: "14 Sahajanand Society, Navrangpura, Ahmedabad",
          notes: "Prasad and a simple lunch follow the katha.",
        },
        {
          id: "varmala",
          name: "Varmala",
          startsAt: inDays(46, "18:30"),
          endsAt: inDays(46, "19:45"),
          venueName: "The Courtyard at House of MG",
          address: "Lal Darwaja, Ahmedabad",
          dressCode: "Festive; a touch of gold for the jubilee",
          notes: "The garlands are exchanged at 7. Please be seated by 6:45.",
        },
        {
          id: "dinner",
          name: "Dinner",
          startsAt: inDays(46, "20:00"),
          venueName: "Agashiye, House of MG",
          address: "Lal Darwaja, Ahmedabad",
          notes: "A Gujarati thali on the terrace, and a few old songs.",
        },
      ],
      story: [
        {
          title: "The wedding in the pol",
          date: "Khadia, 1977",
          text: "A borrowed band, a mandap tied by the neighbours, and four hundred guests on a budget for one hundred.",
          mediaId: "s1",
        },
        {
          title: "Letters from Bombay",
          date: "1979–1981",
          text: "Pappa’s first posting kept them apart for two years. Mummy still has every letter, in a Parle biscuit tin.",
          mediaId: "s2",
        },
        {
          title: "A house full again",
          date: "Navrangpura, 2014 onwards",
          text: "Three children, then five grandchildren, and the dining table grew two extra leaves.",
          mediaId: "s3",
        },
      ],
      gallery: ["g1", "g2", "g3", "g4", "g5", "g6"],
      rsvp: { enabled: true, deadline: dayIn(32), note: "So we can plan the dinner and keep you a seat on the terrace." },
      contacts: [
        { name: "Ketan Patel", phone: "+91 98250 00000", label: "Elder son" },
        { name: "Hetal Shah", phone: "+91 99090 00000", label: "Daughter" },
      ],
      compliments: {
        names: [
          "Ketan & Rupal Patel",
          "Nilesh & Bijal Patel",
          "Hetal & Samir Shah",
          "Grandchildren Dhruv, Aarya, Vihaan, Kavya & Mihir",
        ],
      },
      theme: { palette: "suvarna" },
      hiddenSections: [],
    },
    {
      cover: demoPhoto("couple-bench"),
      s1: demoPhoto("old-wooden-door"),
      s2: demoPhoto("old-letters"),
      s3: demoPhoto("dining-room"),
      g1: demoPhoto("vintage-camera"),
      g2: demoPhoto("couple-steps"),
      g3: demoPhoto("chai-cups"),
      g4: demoPhoto("table-spread"),
      g5: demoPhoto("string-lights-terrace"),
      g6: demoPhoto("rose-tea"),
    },
  );
}
