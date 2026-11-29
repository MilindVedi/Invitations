import { dayIn, demoPhoto, demoSite, inDays } from "../kit/demo";
import type { ViewableSite } from "../kit/types";
import { meta } from "./meta";

/**
 * Sample site for /templates/engagement-mehendi/preview: an engagement on
 * Lake Pichola, Udaipur — two neighbouring families, a ring ceremony on the
 * island palace and a mehendi evening on the ghat.
 */
export function demo(): ViewableSite {
  return demoSite(
    meta,
    {
      schemaVersion: 1,
      hero: {
        title: "Arjun & Navya",
        subtitle: "are getting engaged",
        invocation: "॥ ॐ गं गणपतये नमः ॥",
        coverMediaId: "cover",
      },
      hosts: [
        { name: "Arjun", role: "Groom-to-be" },
        { name: "Navya", role: "Bride-to-be" },
        { name: "Rakesh & Kavita Mehta", role: "Parents of the groom" },
        { name: "Devendra & Sunanda Ranawat", role: "Parents of the bride" },
      ],
      message:
        "Two families who have shared a wall on Lal Ghat for thirty years are finally making it official. Come for the rings, stay for the mehendi, and dance with us by the lake.",
      events: [
        {
          id: "ring-ceremony",
          name: "Ring Ceremony",
          startsAt: inDays(40, "11:00"),
          endsAt: inDays(40, "14:00"),
          venueName: "Jag Mandir Island Palace",
          address: "Lake Pichola, Udaipur, Rajasthan 313001",
          dressCode: "Pastels and gota-patti",
          notes: "Boats leave from Bansi Ghat, City Palace, every fifteen minutes from 10:15 am.",
        },
        {
          id: "mehendi-dinner",
          name: "Mehendi & Dinner",
          startsAt: inDays(40, "18:30"),
          endsAt: inDays(40, "23:00"),
          venueName: "Amet Haveli",
          address: "Outside Chandpole, Hanuman Ghat, Udaipur, Rajasthan 313001",
          dressCode: "Something green, and shoes you can dance in",
          notes: "Mehendi artists from 6:30 pm. Dinner on the ghat at 8:30.",
        },
      ],
      story: [
        {
          title: "One shared wall",
          date: "1996 – 2014",
          text: "Two houses on Lal Ghat and a cricket ball that kept landing in the wrong courtyard.",
          mediaId: "s1",
        },
        {
          title: "Ahmedabad weekends",
          date: "2019",
          text: "Navya left for design school. Arjun found a reason to visit every other Saturday.",
          mediaId: "s2",
        },
        {
          title: "The question",
          date: "Diwali, 2025",
          text: "On the terrace, sparklers in hand, with both families pretending not to watch from the stairs.",
          mediaId: "s3",
        },
      ],
      gallery: ["g1", "g2", "g3", "g4", "g5"],
      rsvp: { enabled: true, deadline: dayIn(28), note: "It helps us book enough boats, and enough mehendi artists." },
      contacts: [
        { name: "Kunal Mehta", label: "Brother of the groom", phone: "+91 98290 00000" },
        { name: "Riddhi Ranawat", label: "Cousin of the bride", phone: "+91 94140 00000" },
      ],
      compliments: {
        names: [
          "Nana–Nani: Bhupendra & Sushila Ranawat",
          "Chittora family, Udaipur",
          "Jain family, Bhilwara",
          "Mehta family, Ahmedabad",
        ],
      },
      theme: { palette: "henna" },
      hiddenSections: [],
    },
    {
      cover: demoPhoto("heart-hands-sunset"),
      s1: demoPhoto("rose-tea"),
      s2: demoPhoto("couple-bench"),
      s3: demoPhoto("sparkler-hands"),
      g1: demoPhoto("coral-flowers"),
      g2: demoPhoto("string-lights-terrace"),
      g3: demoPhoto("chai-cups"),
      g4: demoPhoto("orange-tulips"),
      g5: demoPhoto("terracotta-coffee"),
    },
  );
}
