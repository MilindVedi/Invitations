import { dayIn, demoPhoto, demoSite, inDays } from "../kit/demo";
import type { ViewableSite } from "../kit/types";
import { meta } from "./meta";

/**
 * Sample site for /templates/birthday-balloons/preview — the same shape a real
 * site receives from the API. Photos come from the shared demo library; the
 * story section is hidden (most children's invitations have none) but the
 * design supports it.
 */
export function demo(): ViewableSite {
  return demoSite(
    meta,
    {
      schemaVersion: 1,
      hero: {
        title: "Kiaan turns 5!",
        subtitle: "Come for the games, stay for the cake",
        milestone: "5",
        coverMediaId: "cover",
      },
      hosts: [
        { name: "Neha", role: "Mum" },
        { name: "Arjun", role: "Dad" },
      ],
      message:
        "Our little explorer is turning five, and a party isn’t a party without his favourite people. Bring your loudest cheer — there will be games, a magic show and far too much cake.",
      events: [
        {
          id: "party",
          name: "Kiaan’s birthday party",
          startsAt: inDays(24, "16:00"),
          endsAt: inDays(24, "19:30"),
          venueName: "Little Elephant Play Café",
          address: "80 Feet Road, 4th Block, Koramangala, Bengaluru",
          dressCode: "Your favourite animal",
          notes: "Treasure hunt at 4:30, magic show at 5:15, cake at 6. Parents, there’s filter coffee for you.",
        },
      ],
      story: [
        { title: "Hello, world", date: "December 2021", text: "Three kilos of opinions, arriving two weeks early.", mediaId: "s1" },
        { title: "First wobbly ride", date: "Summer 2025", text: "The tricycle won the first round. Kiaan won every one after.", mediaId: "s2" },
      ],
      gallery: ["g1", "g2", "g3", "g4", "g5"],
      rsvp: { enabled: true, deadline: dayIn(17), note: "So we have enough party bags for everyone." },
      contacts: [
        { name: "Neha Rao", label: "Kiaan’s mum", phone: "+91 98450 00000" },
        { name: "Arjun Rao", label: "Kiaan’s dad", phone: "+91 99860 00000" },
      ],
      compliments: {
        names: ["Ajji & Thatha — Srinivas & Kamala Rao, Mysuru", "Nani & Nana — Prakash & Usha Shetty, Mangaluru", "Meera Atthe & family, Pune", "The Kulkarnis, next door"],
      },
      theme: { palette: "sunshine" },
      hiddenSections: ["story"],
    },
    {
      cover: demoPhoto("candy"),
      s1: demoPhoto("swings"),
      s2: demoPhoto("tricycle"),
      g1: demoPhoto("balloon-sky"),
      g2: demoPhoto("ferris-wheel"),
      g3: demoPhoto("strawberries"),
      g4: demoPhoto("hot-air-balloons"),
      g5: demoPhoto("tricycle"),
    },
  );
}
