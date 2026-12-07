import { dayIn, demoPhoto, demoSite, inDays } from "../kit/demo";
import type { ViewableSite } from "../kit/types";
import { meta } from "./meta";

/**
 * Sample site for /templates/birthday-milestone/preview: Kamala Paati's 80th
 * in Mylapore, hosted by her children — an Ayush homam and puja in the
 * morning, then a banana-leaf lunch in the same hall.
 */
export function demo(): ViewableSite {
  // The sample date moves with today, so the life's years move with it: she is always turning 80.
  const born = Number(inDays(42, "07:30").slice(0, 4)) - 80;
  return demoSite(
    meta,
    {
      schemaVersion: 1,
      hero: {
        title: "Kamala Paati turns 80",
        subtitle: "A morning puja and a family lunch, to thank God for eighty good years",
        invocation: "॥ श्री गणेशाय नमः ॥",
        milestone: "80",
        coverMediaId: "cover",
      },
      hosts: [
        { name: "Ramesh & Sudha Iyer", role: "Son and daughter-in-law" },
        { name: "Kavitha & Arun Menon", role: "Daughter and son-in-law" },
        { name: "Aditya, Meera, Karthik, Divya & Sneha", role: "The grandchildren" },
      ],
      message:
        "Amma has spent eighty years feeding, teaching and worrying about all of us. This once, we would like to do the worrying. Please come, take her blessings, and stay for lunch.",
      events: [
        {
          id: "puja",
          name: "Ayush Homam & Puja",
          startsAt: inDays(42, "07:30"),
          endsAt: inDays(42, "11:00"),
          venueName: "Sri Lakshmi Kalyana Mandapam",
          address: "Luz Church Road, Mylapore, Chennai",
          dressCode: "Traditional",
          notes: "Breakfast is served from 8:30. Do come early if you would like to be part of the homam.",
        },
        {
          id: "lunch",
          name: "Lunch",
          startsAt: inDays(42, "12:30"),
          endsAt: inDays(42, "15:00"),
          venueName: "Sri Lakshmi Kalyana Mandapam",
          address: "Luz Church Road, Mylapore, Chennai",
          notes: "A banana-leaf lunch in the dining hall upstairs. There is a lift.",
        },
      ],
      story: [
        {
          title: "Born in Kumbakonam",
          date: String(born),
          text: "The fourth of seven children, in a house by the Kaveri where her height is still marked on the kitchen door.",
        },
        {
          title: "A teacher at nineteen",
          date: String(born + 19),
          text: "Thirty-five years of teaching mathematics at a girls’ school in Mylapore. Half the neighbourhood still calls her Teacher.",
          mediaId: "s1",
        },
        {
          title: "Married, and moved to Madras",
          date: String(born + 22),
          text: "Letters every week for a year before the wedding. She kept every one of them.",
          mediaId: "s2",
        },
        {
          title: "Paati, five times over",
          date: `${born + 50} onwards`,
          text: "Five grandchildren, two great-grandchildren, and a recipe notebook nobody else is allowed to touch.",
        },
      ],
      gallery: ["g1", "g2", "g3", "g4", "g5", "g6"],
      rsvp: { enabled: true, deadline: dayIn(30), note: "So that we can plan the lunch. Little ones count too." },
      contacts: [
        { name: "Ramesh Iyer", phone: "+91 98400 00000", label: "Son" },
        { name: "Kavitha Menon", phone: "+91 98410 00000", label: "Daughter" },
      ],
      compliments: {
        names: ["The Iyer family, Chennai", "The Menon family, Bengaluru", "Her students from Mylapore", "Paati’s sisters: Saroja, Lalitha & Janaki"],
      },
      theme: { palette: "van" },
      hiddenSections: [],
    },
    {
      cover: demoPhoto("piano-hands"),
      s1: demoPhoto("typewriter"),
      s2: demoPhoto("old-letters"),
      g1: demoPhoto("dining-room"),
      g2: demoPhoto("rose-tea"),
      g3: demoPhoto("old-wooden-door"),
      g4: demoPhoto("vintage-camera"),
      g5: demoPhoto("chai-cups"),
      g6: demoPhoto("clock"),
    },
  );
}
