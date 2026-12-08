import type { InvitationContent } from "@/lib/api/types";
import { dayIn, demoPhoto, demoSite, inDays } from "../kit/demo";
import type { ViewableSite } from "../kit/types";
import { meta } from "./meta";

/**
 * Sample site for /templates/other-radio/preview — a retirement in Mysuru: a
 * physics teacher's last day, a lunch at home and an evening of old songs.
 */
export function demo(): ViewableSite {
  const content: InvitationContent = {
    schemaVersion: 1,
    hero: {
      title: "Raghu Rao’s Retirement",
      subtitle: "After 36 years of teaching physics at Maharaja’s College",
      coverMediaId: "cover",
    },
    hosts: [
      { name: "Sudha & Kiran Rao", role: "Your hosts" },
      { name: "Anjali & Vikram", role: "The grandchildren, in charge of the music" },
    ],
    message:
      "Appa has explained how a valve radio works to three generations of students, and most of us at home. He finally has time to fix the one in the hall. Come and wish him well — there will be lunch, and later, his favourite songs.",
    events: [
      {
        id: "lunch",
        name: "Farewell lunch",
        startsAt: inDays(32, "12:30"),
        endsAt: inDays(32, "15:00"),
        venueName: "Rao House",
        address: "14, 3rd Cross, Saraswathipuram, Mysuru",
        dressCode: "Whatever is comfortable",
        notes: "Bisi bele bath, holige and Amma’s filter coffee.",
      },
      {
        id: "songs",
        name: "An evening of old songs",
        startsAt: inDays(32, "18:30"),
        endsAt: inDays(32, "21:30"),
        venueName: "The terrace, Rao House",
        address: "14, 3rd Cross, Saraswathipuram, Mysuru",
        notes: "Bring a song request. Appa will tell you the year it came out.",
      },
    ],
    story: [
      { title: "The first class", date: "1989", text: "Room 12, sixty students and one working fan.", mediaId: "s1" },
      { title: "The radio in the hall", date: "1994", text: "Bought second-hand on Sayyaji Rao Road, and still playing.", mediaId: "s2" },
      { title: "The last bell", date: "2026", text: "His students came back to ring it for him." },
    ],
    gallery: ["g1", "g2", "g3", "g4", "g5"],
    rsvp: { enabled: true, deadline: dayIn(24), note: "So Amma knows how much coffee to make." },
    contacts: [
      { name: "Kiran Rao", phone: "+91 98450 00000", label: "Directions and parking" },
      { name: "Anjali Rao", phone: "+91 99000 00000", label: "Song requests" },
    ],
    compliments: {
      names: ["The Physics Department, Maharaja’s College", "The Bhat family, Udupi", "Class of ’98", "Your neighbours on 3rd Cross"],
    },
    theme: { palette: "teak" },
    hiddenSections: [],
  };

  return demoSite(meta, content, {
    cover: demoPhoto("cosy-mug"),
    s1: demoPhoto("old-letters"),
    s2: demoPhoto("vintage-camera"),
    g1: demoPhoto("string-lights-terrace"),
    g2: demoPhoto("chai-cups"),
    g3: demoPhoto("table-spread"),
    g4: demoPhoto("piano-hands"),
    g5: demoPhoto("dining-room"),
  });
}
