import type { InvitationContent } from "@/lib/api/types";
import { dayIn, demoPhoto, demoSite, inDays } from "../kit/demo";
import type { ViewableSite } from "../kit/types";
import { meta } from "./meta";

/** Sample site for /templates/other-diya/preview — a family Diwali in Delhi. */
export function demo(): ViewableSite {
  const content: InvitationContent = {
    schemaVersion: 1,
    hero: {
      title: "Diwali at the Kapoors’",
      subtitle: "Lakshmi Puja at dusk, then dinner and cards",
      invocation: "शुभ दीपावली",
      coverMediaId: "cover",
    },
    hosts: [
      { name: "Vikram & Anjali Kapoor", role: "Your hosts" },
      { name: "Ishaan & Myra", role: "In charge of the sparklers" },
    ],
    message:
      "The diyas are washed, the rangoli colours are out and Dadi has started on the gujiyas. Come light a lamp with us, stay for dinner, and lose a little at cards.",
    events: [
      {
        id: "puja",
        name: "Lakshmi Puja",
        startsAt: inDays(24, "18:30"),
        endsAt: inDays(24, "19:30"),
        venueName: "Kapoor House",
        address: "C-14, Shanti Niketan, New Delhi",
        dressCode: "Festive Indian, something bright",
        notes: "Diyas and rangoli colours are on us. Bring the children.",
      },
      {
        id: "dinner",
        name: "Dinner & cards",
        startsAt: inDays(24, "20:00"),
        endsAt: inDays(24, "23:30"),
        venueName: "The terrace, Kapoor House",
        address: "C-14, Shanti Niketan, New Delhi",
        notes: "Teen patti tables open after dinner. Stakes: kaju katli only.",
      },
    ],
    story: [
      { title: "The first Kapoor Diwali", date: "1998", text: "Two rooms in Lajpat Nagar, eleven diyas and every neighbour on the floor.", mediaId: "s1" },
      { title: "The terrace years", date: "2012", text: "We moved to Shanti Niketan and the card tables moved upstairs.", mediaId: "s2" },
      { title: "This year", date: "2026", text: "Ishaan has promised to make the rangoli. Myra has promised to supervise." },
    ],
    gallery: ["g1", "g2", "g3", "g4", "g5", "g6"],
    rsvp: { enabled: true, deadline: dayIn(18), note: "So we know how many plates (and card tables) to set." },
    contacts: [
      { name: "Anjali Kapoor", phone: "+91 98110 00000", label: "Directions and parking" },
      { name: "Kabir Kapoor", phone: "+91 99990 00000", label: "Running late? Call me" },
    ],
    compliments: {
      names: ["Nani & Nanu — Om Prakash & Kamla Mehra, Amritsar", "The Bhatia family, Gurugram", "Rohit & Simran Kapoor, Toronto", "Your neighbours in Shanti Niketan"],
    },
    theme: { palette: "amavasya" },
    hiddenSections: ["story"],
  };

  return demoSite(meta, content, {
    cover: demoPhoto("sparkler-hands"),
    s1: demoPhoto("chai-cups"),
    s2: demoPhoto("string-lights-terrace"),
    g1: demoPhoto("sparkler"),
    g2: demoPhoto("string-lights-terrace"),
    g3: demoPhoto("firework-gold"),
    g4: demoPhoto("table-spread"),
    g5: demoPhoto("fireworks-colour"),
    g6: demoPhoto("candy"),
  });
}
