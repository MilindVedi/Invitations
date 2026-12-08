import type { InvitationContent } from "@/lib/api/types";
import { dayIn, demoPhoto, demoSite, inDays } from "../kit/demo";
import type { ViewableSite } from "../kit/types";
import { meta } from "./meta";

/**
 * Sample site for /templates/housewarming-naksha/preview — the Reddy
 * family’s gruhapravesam in the house they built in Hyderabad: a morning
 * vastu puja, then lunch in the garden.
 */
export function demo(): ViewableSite {
  const address = "Plot 14, Road No. 3, Kokapet, Hyderabad, Telangana 500075";
  const content: InvitationContent = {
    schemaVersion: 1,
    hero: {
      title: "The Reddy family",
      subtitle: "invite you to the gruhapravesam of the house they built",
      invocation: "॥ श्री गणेशाय नमः ॥",
    },
    hosts: [
      { name: "Anand & Mrunalini Reddy" },
      { name: "Srikanth & Vasudha Reddy", role: "Amma and Nanna" },
    ],
    message:
      "Three years ago this was a plot of red soil and a drawing on Anand’s desk. The walls are up, the paint is dry and the kitchen is exactly where Amma wanted it. Come for the vastu puja, stay for lunch, and help us make the house a home.",
    events: [
      {
        id: "puja",
        name: "Vastu Puja & Gruhapravesam",
        startsAt: inDays(26, "08:30"),
        endsAt: inDays(26, "11:30"),
        venueName: "Our new home",
        address,
        dressCode: "Traditional",
        notes: "The muhurat is at 8:45 am. Do come a little early.",
      },
      {
        id: "lunch",
        name: "Lunch",
        startsAt: inDays(26, "12:30"),
        endsAt: inDays(26, "15:00"),
        venueName: "The garden, ground floor",
        address,
        notes: "Pulihora, gongura pachadi and Amma’s double ka meetha.",
      },
    ],
    story: [
      {
        title: "A plot in Kokapet",
        date: "March 2023",
        text: "Red soil, one neem tree and a view of the rocks, if you stood on the car roof.",
      },
      {
        title: "The naksha",
        date: "September 2023",
        text: "Eleven versions of the plan. Amma moved the kitchen three times; the pooja room never moved at all.",
        mediaId: "s1",
      },
      {
        title: "The keys",
        date: "November 2026",
        text: "The contractor handed them over with a box of laddus. We have been sitting on the floor of the empty living room ever since.",
        mediaId: "s2",
      },
    ],
    gallery: ["g1", "g2", "g3", "g4", "g5"],
    rsvp: { enabled: true, deadline: dayIn(19), note: "So we know how much pulihora to make." },
    contacts: [
      { name: "Anand Reddy", phone: "+91 98480 00000", label: "Directions and parking" },
      { name: "Mrunalini Reddy", phone: "+91 98490 00000", label: "Anything else" },
    ],
    compliments: {
      names: ["Ammamma & Thatha, Warangal", "The Rao family, Vijayawada", "Kiran Babai & family, Karimnagar", "Our neighbours on Road No. 3"],
    },
    theme: { palette: "blueprint" },
    hiddenSections: [],
  };

  return demoSite(meta, content, {
    s1: demoPhoto("typewriter"),
    s2: demoPhoto("old-wooden-door"),
    g1: demoPhoto("dining-room"),
    g2: demoPhoto("cafe-plants"),
    g3: demoPhoto("chai-cups"),
    g4: demoPhoto("table-spread"),
    g5: demoPhoto("string-lights-terrace"),
  });
}
