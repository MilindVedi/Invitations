import type { InvitationContent } from "@/lib/api/types";
import { dayIn, demoPhoto, demoSite, inDays } from "../kit/demo";
import type { ViewableSite } from "../kit/types";
import { meta } from "./meta";

/**
 * Sample site for /templates/other-ticket/preview — a station superintendent's
 * retirement in Chennai, thrown by his family at the railway institute.
 */
export function demo(): ViewableSite {
  const content: InvitationContent = {
    schemaVersion: 1,
    hero: {
      title: "Ramesh Iyer retires",
      subtitle: "Thirty-eight years with Southern Railway. Come and wave him off on the last one.",
      coverMediaId: "cover",
    },
    hosts: [
      { name: "Lakshmi Iyer", role: "His wife, and the real timekeeper" },
      { name: "Karthik & Divya", role: "His children" },
    ],
    message:
      "Appa has never once been late, never missed a shift and never let us forget it. On his last day at Perambur we want everyone who stood on a platform with him to be there — for filter coffee, speeches that run long, and one final whistle.",
    events: [
      {
        id: "send-off",
        name: "The send-off",
        startsAt: inDays(26, "17:30"),
        endsAt: inDays(26, "19:00"),
        venueName: "Railway Institute, Perambur",
        address: "Konnur High Road, Perambur, Chennai",
        notes: "Speeches from his old colleagues. Keep yours under five minutes — he will be timing you.",
      },
      {
        id: "dinner",
        name: "Dinner",
        startsAt: inDays(26, "19:30"),
        endsAt: inDays(26, "22:30"),
        venueName: "The lawn, Railway Institute",
        address: "Konnur High Road, Perambur, Chennai",
        dressCode: "Comfortable; there will be dancing (Appa included)",
      },
    ],
    story: [
      { title: "Booking clerk, Arakkonam", date: "1988", text: "His first posting: a wooden window, a dating press and a queue that never ended.", mediaId: "s1" },
      { title: "Station master, Katpadi", date: "2003", text: "The year he learnt every train by its whistle — and the names of every chaiwala on platform two." },
      { title: "Superintendent, Perambur", date: "2016", text: "The big station, the big desk, and still the first one in every morning.", mediaId: "s2" },
    ],
    gallery: ["g1", "g2", "g3", "g4", "g5"],
    rsvp: { enabled: true, deadline: dayIn(18), note: "So we know how many plates — and how many chairs for the speeches." },
    contacts: [
      { name: "Karthik Iyer", phone: "+91 98400 00000", label: "Directions and parking" },
      { name: "Divya Iyer", phone: "+91 99620 00000", label: "Want to say a few words?" },
    ],
    compliments: {
      names: ["His colleagues at Perambur", "The Arakkonam booking office, 1988 batch", "Venkat & Shoba Raman, Bengaluru", "The Iyer family, Thanjavur"],
    },
    theme: { palette: "second" },
    hiddenSections: [],
  };

  return demoSite(meta, content, {
    cover: demoPhoto("clock"),
    s1: demoPhoto("old-letters"),
    s2: demoPhoto("street-lamps"),
    g1: demoPhoto("chai-cups"),
    g2: demoPhoto("string-lights-terrace"),
    g3: demoPhoto("table-spread"),
    g4: demoPhoto("vintage-camera"),
    g5: demoPhoto("sparkler-hands"),
  });
}
