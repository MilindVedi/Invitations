import { dayIn, demoPhoto, demoSite, inDays } from "../kit/demo";
import type { ViewableSite } from "../kit/types";
import { meta } from "./meta";

/**
 * Sample site for /templates/anniversary-gramophone/preview: Alok and Nandini
 * Srivastava of Lucknow, twenty-five years married. Their children host a
 * dinner at an old Kaiserbagh kothi, and the family stays on for Sunday lunch
 * at home. The story is told as their record's track list.
 */
export function demo(): ViewableSite {
  return demoSite(
    meta,
    {
      schemaVersion: 1,
      hero: {
        title: "Alok & Nandini",
        subtitle: "celebrate twenty-five years of their song",
        milestone: "25",
        coverMediaId: "cover",
      },
      hosts: [
        { name: "Alok", role: "Husband" },
        { name: "Nandini", role: "Wife" },
        { name: "Ishita & Vedant", role: "Their children" },
        { name: "Smt. Kamla Srivastava, Dadi", role: "With the blessings of" },
      ],
      message:
        "Twenty-five years ago a transistor radio was playing at the back of a shaadi pandal in Aminabad, and Papa asked Mummy whether she liked the song. She said no. He has been trying to change her mind ever since. Come and spend an evening with the people who sang along with them.",
      events: [
        {
          id: "dinner",
          name: "Silver anniversary dinner",
          startsAt: inDays(45, "19:30"),
          endsAt: inDays(45, "23:00"),
          venueName: "Kaiserbagh Kothi",
          address: "Kaiserbagh, Lucknow, Uttar Pradesh",
          dressCode: "Your best silk, or a bandhgala",
          notes: "Old songs from 8. Requests welcome, especially the ones Papa sings off-key.",
        },
        {
          id: "lunch",
          name: "Sunday lunch at home",
          startsAt: inDays(46, "13:00"),
          endsAt: inDays(46, "16:00"),
          venueName: "The Srivastava home",
          address: "Vikas Nagar, Lucknow, Uttar Pradesh",
          notes: "Just family. Mummy is making her tehri.",
        },
      ],
      story: [
        {
          title: "A song she didn’t like",
          date: "1999",
          text: "A cousin’s wedding in Aminabad, a transistor at the back of the pandal, and the first argument.",
          mediaId: "s1",
        },
        {
          title: "Letters to Allahabad",
          date: "1999–2001",
          text: "Two years of inland letters, one every Thursday, each with a song written at the bottom.",
          mediaId: "s2",
        },
        {
          title: "The shaadi",
          date: "February 2002",
          text: "Five hundred guests, a band that knew only three songs, and a groom who danced to all of them.",
        },
        {
          title: "The first Maruti",
          date: "2006",
          text: "Ishita in the back seat and a cassette player that ate every tape they owned.",
          mediaId: "s3",
        },
        {
          title: "Vedant, and a full house",
          date: "2008",
          text: "Sleepless nights, louder mornings, and the radiogram moved to the top shelf.",
        },
        {
          title: "Still dancing",
          date: "Today",
          text: "Same song, same argument. She likes it now. She won’t say so.",
          mediaId: "s4",
        },
      ],
      gallery: ["g1", "g2", "g3", "g4", "g5"],
      rsvp: { enabled: true, deadline: dayIn(35), note: "Tell us if you’ll be there, and which song you want to hear." },
      contacts: [
        { name: "Ishita Srivastava", phone: "+91 94150 00000", label: "Daughter" },
        { name: "Vedant Srivastava", phone: "+91 98390 00000", label: "Son" },
      ],
      compliments: {
        names: ["Nana–Nani: Shri Ramesh & Smt. Usha Mathur, Kanpur", "Srivastava family, Lucknow", "Mathur family, Kanpur", "The Aminabad gang"],
      },
      theme: { palette: "lal" },
      hiddenSections: [],
    },
    {
      cover: demoPhoto("couple-bench"),
      s1: demoPhoto("string-lights-lane"),
      s2: demoPhoto("old-letters"),
      s3: demoPhoto("vintage-car"),
      s4: demoPhoto("piano-hands"),
      g1: demoPhoto("string-lights-terrace"),
      g2: demoPhoto("table-spread"),
      g3: demoPhoto("rose-tea"),
      g4: demoPhoto("sparkler-hands"),
      g5: demoPhoto("dining-room"),
    },
  );
}
