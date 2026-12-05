import { dayIn, demoPhoto, demoSite, inDays } from "../kit/demo";
import type { ViewableSite } from "../kit/types";
import { meta } from "./meta";

/**
 * Sample site for /templates/engagement-bandhani/preview: a Gujarati sagai in
 * Ahmedabad — gol dhana at the bride's home in the morning, the chunri vidhi
 * and ring ceremony that evening, and garba to close.
 */
export function demo(): ViewableSite {
  return demoSite(
    meta,
    {
      schemaVersion: 1,
      hero: {
        title: "Dhruvi & Kavan",
        subtitle: "are getting engaged",
        invocation: "॥ શ્રી ગણેશાય નમઃ ॥",
        coverMediaId: "cover",
      },
      hosts: [
        { name: "Dhruvi", role: "Bride-to-be" },
        { name: "Kavan", role: "Groom-to-be" },
        { name: "Smt. Hetal & Shri Nilesh Parikh", role: "Parents of the bride" },
        { name: "Smt. Rekha & Shri Mahendra Jhaveri", role: "Parents of the groom" },
      ],
      message:
        "The gol dhana is ready and the chunri is tied. With the blessings of our elders, we invite you to the sagai of our children — come early, eat well, and stay for the garba.",
      events: [
        {
          id: "gol-dhana",
          name: "Gol Dhana",
          startsAt: inDays(44, "10:30"),
          endsAt: inDays(44, "13:00"),
          venueName: "Parikh Niwas",
          address: "Sardar Patel Colony, Navrangpura, Ahmedabad, Gujarat",
          notes: "Coriander seeds and jaggery for everyone, then lunch at home.",
        },
        {
          id: "sagai",
          name: "Chunri Vidhi & Ring Ceremony",
          startsAt: inDays(44, "18:30"),
          endsAt: inDays(44, "21:00"),
          venueName: "The House of MG",
          address: "Lal Darwaja, Ahmedabad, Gujarat",
          dressCode: "Bandhani, leheriya — any bright colour",
        },
        {
          id: "garba",
          name: "Raas–Garba",
          startsAt: inDays(44, "21:30"),
          venueName: "Courtyard, The House of MG",
          address: "Lal Darwaja, Ahmedabad, Gujarat",
          dressCode: "Comfortable shoes",
          notes: "Dandiya sticks at the door.",
        },
      ],
      story: [
        {
          title: "Two plates of khaman",
          date: "Law Garden, 2020",
          text: "The last two plates at the stall, and neither of them willing to give theirs up. They shared.",
          mediaId: "s1",
        },
        {
          title: "Navratri, nine nights running",
          date: "October, 2023",
          text: "He could not dance. She taught him the do-taali by the eighth night.",
          mediaId: "s2",
        },
        {
          title: "Kite day",
          date: "Uttarayan, 2026",
          text: "On her terrace, between kites, with both families pretending not to listen.",
        },
      ],
      gallery: ["g1", "g2", "g3", "g4", "g5", "g6"],
      rsvp: { enabled: true, deadline: dayIn(30), note: "So we know how much gol dhana to make." },
      contacts: [
        { name: "Jinal Parikh", phone: "+91 98250 00000", label: "Sister of the bride" },
        { name: "Harsh Jhaveri", phone: "+91 99090 00000", label: "Brother of the groom" },
      ],
      compliments: {
        names: ["Ba & Dada: Smt. Savita & Shri Ramniklal Parikh", "Parikh parivar, Ahmedabad", "Jhaveri parivar, Surat", "Mama–Mami: Pankaj & Falguni Shah, Jodhpur"],
      },
      theme: { palette: "laal-peela" },
      hiddenSections: [],
    },
    {
      cover: demoPhoto("couple-bench"),
      s1: demoPhoto("table-spread"),
      s2: demoPhoto("string-lights-lane"),
      g1: demoPhoto("string-lights-terrace"),
      g2: demoPhoto("red-blossoms"),
      g3: demoPhoto("sparkler-hands"),
      g4: demoPhoto("coral-flowers"),
      g5: demoPhoto("fireworks-colour"),
      g6: demoPhoto("orange-tulips"),
    },
  );
}
