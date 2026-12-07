import { dayIn, demoPhoto, demoSite, inDays } from "../kit/demo";
import type { ViewableSite } from "../kit/types";
import { meta } from "./meta";

/**
 * Sample site for /templates/anniversary-banyan/preview: Prakash and Shobha
 * Kulkarni, forty years married (their ruby anniversary), a long Sunday lunch
 * at the family wadi outside Pune — under the banyan Prakash planted there —
 * hosted by their children.
 */
export function demo(): ViewableSite {
  return demoSite(
    meta,
    {
      schemaVersion: 1,
      hero: {
        title: "Prakash & Shobha",
        subtitle: "celebrate forty years of marriage",
        milestone: "40",
        coverMediaId: "cover",
      },
      hosts: [
        { name: "Aditi & Rohan", role: "Their children" },
        { name: "Neha & Sameer", role: "Daughter-in-law and son-in-law" },
      ],
      message:
        "In May 1986 Aai and Baba were married in a pandal in Satara, in a downpour nobody had planned for. Forty years, two children, three grandchildren and one stubborn banyan later, we want to thank them in the place they love most. Please come and eat with us.",
      events: [
        {
          id: "lunch",
          name: "Ruby anniversary lunch",
          startsAt: inDays(38, "12:30"),
          endsAt: inDays(38, "16:00"),
          venueName: "Kulkarni Wadi",
          address: "Off Paud Road, near Bhugaon, Mulshi, Pune 412115",
          dressCode: "Easy and comfortable; it’s a farm",
          notes: "Lunch is served under the banyan. Aai has agreed not to cook; Baba has not.",
        },
        {
          id: "tea",
          name: "Tea and old photographs",
          startsAt: inDays(38, "16:30"),
          endsAt: inDays(38, "18:30"),
          venueName: "Kulkarni Wadi",
          address: "Off Paud Road, near Bhugaon, Mulshi, Pune 412115",
          notes: "Bring a photograph of the two of them, if you have one. We are making an album.",
        },
      ],
      story: [
        {
          title: "A wedding in the rain",
          date: "Satara, May 1986",
          text: "The pandal leaked, the band went home early, and Baba carried Aai’s sari pleats through the mud.",
        },
        {
          title: "Two rooms in Sadashiv Peth",
          date: "1989",
          text: "A borrowed cot, a Bajaj scooter and a shelf of letters Aai still will not let anyone read.",
          mediaId: "s2",
        },
        {
          title: "A sapling at the wadi",
          date: "1994",
          text: "Baba planted a banyan by the well. Everyone said it would take a lifetime. It nearly has.",
        },
        {
          title: "Grandparents, three times over",
          date: "2014 – 2021",
          text: "Ira, Kabir and little Mira, who climb the aerial roots and are told off for it.",
          mediaId: "s3",
        },
      ],
      gallery: ["g1", "g2", "g3", "g4", "g5"],
      rsvp: { enabled: true, deadline: dayIn(28), note: "So we know how many plates to set out under the tree." },
      contacts: [
        { name: "Aditi Kulkarni", phone: "+91 98220 00000", label: "Daughter" },
        { name: "Rohan Kulkarni", phone: "+91 98500 00000", label: "Son" },
      ],
      compliments: {
        names: ["Ira, Kabir & Mira", "The Joshi family, Satara", "The Deshmukh family, Kolhapur"],
      },
      theme: { palette: "teak" },
      hiddenSections: [],
    },
    {
      cover: demoPhoto("couple-bench"),
      s2: demoPhoto("old-letters"),
      s3: demoPhoto("swings"),
      g1: demoPhoto("dining-room"),
      g2: demoPhoto("chai-cups"),
      g3: demoPhoto("table-spread"),
      g4: demoPhoto("autumn-leaves"),
      g5: demoPhoto("rose-tea"),
    },
  );
}
