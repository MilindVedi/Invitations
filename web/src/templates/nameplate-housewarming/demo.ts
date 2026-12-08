import type { InvitationContent } from "@/lib/api/types";
import { dayIn, demoPhoto, demoSite, inDays } from "../kit/demo";
import type { ViewableSite } from "../kit/types";
import { meta } from "./meta";

/**
 * Sample site for /templates/housewarming-nameplate/preview: the Iyer family's
 * griha pravesham in Malleshwaram, Bengaluru — a Ganapathi homam at dawn and
 * lunch on banana leaves after.
 */
export function demo(): ViewableSite {
  const address = "No. 27, 9th Cross, Malleshwaram, Bengaluru 560003";
  const content: InvitationContent = {
    schemaVersion: 1,
    hero: {
      title: "Ananda Nilayam",
      subtitle: "The Iyer family invites you to the griha pravesham of our new home",
      invocation: "॥ श्री गणेशाय नमः ॥",
      coverMediaId: "cover",
    },
    hosts: [{ name: "Ramaswamy & Lakshmi Iyer" }, { name: "Karthik & Meera Iyer" }],
    message:
      "Thirty-one years in a rented flat on 4th Main, and Amma still kept a corner of every room for a house she had never seen. The house has a name now, painted by hand on the gate. Come see it, eat with us, and bless it before we move in.",
    events: [
      {
        id: "homam",
        name: "Ganapathi Homam & Griha Pravesham",
        startsAt: inDays(26, "06:30"),
        endsAt: inDays(26, "09:30"),
        venueName: "Ananda Nilayam",
        address,
        dressCode: "Traditional",
        notes: "We cross the threshold with the cow and the milk at 7:10 am, the muhurtham. Filter coffee from 6.",
      },
      {
        id: "lunch",
        name: "Lunch",
        startsAt: inDays(26, "11:30"),
        endsAt: inDays(26, "14:30"),
        venueName: "On the terrace",
        address,
        notes: "On banana leaves. Lakshmi Mami’s payasam, as promised.",
      },
    ],
    story: [
      {
        title: "The plot",
        date: "2019",
        text: "A corner site behind the Kadu Malleshwara temple, bought with a loan, a provident fund and a lot of nerve.",
      },
      {
        title: "The walls",
        date: "2024 – 2026",
        text: "Two monsoons, one very patient mason called Manjunath, and Appa on site every evening with a flask of coffee.",
        mediaId: "s1",
      },
      {
        title: "The name",
        date: "November 2026",
        text: "Painted by hand on the gate pillar by the same signwriter who did the temple board. He would not take a rupee more than he quoted.",
        mediaId: "s2",
      },
    ],
    gallery: ["g1", "g2", "g3", "g4", "g5"],
    rsvp: { enabled: true, deadline: dayIn(19), note: "So we know how many leaves to lay out." },
    contacts: [
      { name: "Karthik Iyer", phone: "+91 98450 00000", label: "Directions and parking" },
      { name: "Lakshmi Iyer", phone: "+91 98860 00000", label: "Everything else" },
    ],
    compliments: {
      names: ["Paati: Smt. Kamala Venkataraman, Chennai", "The Subramanian family, Mysuru", "Ravi Mama & family, Coimbatore", "Our neighbours on 9th Cross"],
    },
    theme: { palette: "neela" },
    hiddenSections: [],
  };

  return demoSite(meta, content, {
    cover: demoPhoto("white-house-sea"),
    s1: demoPhoto("yellow-house"),
    s2: demoPhoto("yellow-doorway"),
    g1: demoPhoto("dining-room"),
    g2: demoPhoto("chai-cups"),
    g3: demoPhoto("cafe-plants"),
    g4: demoPhoto("table-spread"),
    g5: demoPhoto("string-lights-terrace"),
  });
}
