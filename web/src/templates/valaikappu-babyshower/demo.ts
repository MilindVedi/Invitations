import { dayIn, demoPhoto, demoSite, inDays } from "../kit/demo";
import type { ViewableSite } from "../kit/types";
import { meta } from "./meta";

/**
 * Sample site for /templates/babyshower-valaikappu/preview: Meenakshi's
 * valaikappu and seemantham in Chennai, hosted by her parents, with Karthik's
 * family coming down from Madurai.
 */
export function demo(): ViewableSite {
  return demoSite(
    meta,
    {
      schemaVersion: 1,
      hero: {
        title: "Meenakshi & Karthik",
        subtitle: "are expecting their first little one",
        invocation: "பிள்ளையார் துணை",
        coverMediaId: "cover",
      },
      hosts: [
        { name: "Meenakshi", role: "Mother-to-be" },
        { name: "Karthik", role: "Father-to-be" },
        { name: "Lakshmi & S. Ramanathan", role: "Meenakshi’s parents" },
        { name: "Vasantha & K. Subramanian", role: "Karthik’s parents, Madurai" },
      ],
      message:
        "In her seventh month, we would like to fill Meenakshi’s arms with bangles and her lap with blessings. Come for the ceremony, stay for lunch on a banana leaf, and bring your loudest good wishes.",
      events: [
        {
          id: "valaikappu",
          name: "Valaikappu & Seemantham",
          startsAt: inDays(26, "09:30"),
          endsAt: inDays(26, "13:30"),
          venueName: "Sri Lakshmi Kalyana Mandapam",
          address: "12 Burkit Road, T. Nagar, Chennai 600017",
          dressCode: "Silk sarees and veshtis, or anything festive",
          notes: "The bangle ceremony begins at 10. Lunch is served from 12:30.",
        },
      ],
      story: [
        {
          title: "Filter coffee, twice",
          date: "Mylapore, 2021",
          text: "A friend’s birthday, one shared table, and a second coffee neither of them needed.",
          mediaId: "s1",
        },
        {
          title: "The good news",
          date: "Summer 2026",
          text: "Paati guessed before anyone told her. She still hasn’t said how.",
          mediaId: "s2",
        },
      ],
      gallery: ["g1", "g2", "g3", "g4", "g5"],
      rsvp: { enabled: true, deadline: dayIn(19), note: "So we know how many leaves to lay, and how many bangles to keep ready." },
      contacts: [
        { name: "Lakshmi Ramanathan", label: "Meenakshi’s mother", phone: "+91 98400 00000" },
        { name: "Arun Subramanian", label: "Karthik’s brother", phone: "+91 94430 00000" },
      ],
      compliments: {
        names: ["Periyappa & Periyamma — R. Venkatesh & Uma, Coimbatore", "The Subramanian family, Madurai", "Meenakshi’s school friends, Adyar"],
      },
      theme: { palette: "haldi" },
      hiddenSections: [],
    },
    {
      cover: demoPhoto("couple-bench"),
      s1: demoPhoto("chai-cups"),
      s2: demoPhoto("swings"),
      g1: demoPhoto("red-blossoms"),
      g2: demoPhoto("coral-flowers"),
      g3: demoPhoto("table-spread"),
      g4: demoPhoto("yellow-doorway"),
      g5: demoPhoto("sparkler-hands"),
    },
  );
}
