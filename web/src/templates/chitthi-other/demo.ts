import type { InvitationContent } from "@/lib/api/types";
import { dayIn, demoPhoto, demoSite, inDays } from "../kit/demo";
import type { ViewableSite } from "../kit/types";
import { meta } from "./meta";

/**
 * Sample site for /templates/other-chitthi/preview: a schoolteacher's
 * retirement in Almora — a katha at home in the morning, lunch for old
 * students and neighbours after. The kind of news families once sent by
 * inland letter.
 */
export function demo(): ViewableSite {
  const content: InvitationContent = {
    schemaVersion: 1,
    hero: {
      title: "Masterji retires",
      subtitle: "after thirty-six years of teaching mathematics at Government Inter College, Almora",
      invocation: "॥ श्री गणेशाय नमः ॥",
      coverMediaId: "cover",
    },
    hosts: [
      { name: "Kamla & Mohan Lal Joshi", role: "Your hosts" },
      { name: "Neeraj, Deepa & Ankit", role: "The children, who are doing the cooking" },
    ],
    message:
      "After thirty-six years of chalk dust and unit tests, Papa is putting down his red pen. We are marking the day the way he would want: a katha at home in the morning, then lunch with everyone who ever sat in his classroom or at his table.",
    events: [
      {
        id: "katha",
        name: "Satyanarayan Katha",
        startsAt: inDays(36, "10:00"),
        endsAt: inDays(36, "12:00"),
        venueName: "Joshi Niwas",
        address: "Lower Mall Road, Almora, Uttarakhand 263601",
        dressCode: "Whatever is comfortable on a durrie",
        notes: "Prasad after the aarti. The steps are steep — the gate on Lower Mall is easier.",
      },
      {
        id: "lunch",
        name: "Lunch and a few speeches",
        startsAt: inDays(36, "13:00"),
        endsAt: inDays(36, "16:00"),
        venueName: "Hotel Shikhar, the terrace",
        address: "The Mall, Almora, Uttarakhand 263601",
        notes: "Speeches limited to three minutes. Masterji will be timing them.",
      },
    ],
    story: [
      { title: "The first posting", date: "1990", text: "A new teacher, one trunk and a bus ticket from Haldwani. He wrote home every Sunday.", mediaId: "s1" },
      { title: "The typewriter years", date: "2003", text: "Question papers typed at the dining table, two carbon copies each, the whole house told to be quiet.", mediaId: "s2" },
      { title: "The last bell", date: "This March", text: "His final class gave him a fountain pen. He says he will finally answer all his letters." },
    ],
    gallery: ["g1", "g2", "g3", "g4", "g5", "g6"],
    rsvp: { enabled: true, deadline: dayIn(28), note: "So Deepa knows how many puris to fry." },
    contacts: [
      { name: "Neeraj Joshi", phone: "+91 94120 00000", label: "Directions and parking" },
      { name: "Deepa Pant", phone: "+91 98370 00000", label: "Staying over? Ask me about rooms" },
    ],
    compliments: {
      names: ["The Pant family, Nainital", "Bua & Phoofaji — Hemlata & Girish Tiwari, Lucknow", "The class of 1998", "Neighbours on Lower Mall Road"],
    },
    theme: { palette: "inland" },
    hiddenSections: [],
  };

  return demoSite(meta, content, {
    cover: demoPhoto("old-wooden-door"),
    s1: demoPhoto("old-letters"),
    s2: demoPhoto("typewriter"),
    g1: demoPhoto("chai-cups"),
    g2: demoPhoto("yellow-doorway"),
    g3: demoPhoto("old-letters"),
    g4: demoPhoto("table-spread"),
    g5: demoPhoto("vintage-camera"),
    g6: demoPhoto("street-lamps"),
  });
}
