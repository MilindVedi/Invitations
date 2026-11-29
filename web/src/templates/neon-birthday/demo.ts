import { dayIn, demoPhoto, demoSite, inDays } from "../kit/demo";
import type { ViewableSite } from "../kit/types";
import { meta } from "./meta";

/** Sample site for /templates/birthday-neon/preview: Rhea's 30th on a Bandra rooftop. */
export function demo(): ViewableSite {
  return demoSite(
    meta,
    {
      schemaVersion: 1,
      hero: {
        title: "Rhea turns 30",
        subtitle: "One loud, glittering night on a Bandra rooftop. You’re coming.",
        milestone: "30",
        coverMediaId: "cover",
      },
      hosts: [
        { name: "Kabir Menon", role: "Partner in crime" },
        { name: "Tanvi & Ishaan", role: "Oldest friends, chief organisers" },
      ],
      message:
        "Thirty is happening whether I’m ready or not, so we’re doing it properly: good food, a better playlist and everyone I love on one rooftop. Wear something that catches the light.",
      events: [
        {
          id: "rooftop",
          name: "Rooftop party",
          startsAt: inDays(38, "20:00"),
          endsAt: inDays(39, "01:00"),
          venueName: "Skyline Social, 14th floor",
          address: "Krystal Tower, Linking Road, Bandra West, Mumbai 400050",
          dressCode: "Sequins & shine",
          notes: "Take the lift to 14, then follow the music.",
        },
        {
          id: "after",
          name: "The after-party",
          startsAt: inDays(39, "01:30"),
          venueName: "Rhea & Kabir’s place",
          address: "Sea Breeze Apartments, Carter Road, Bandra West, Mumbai",
          notes: "Maggi, chai and the last few songs, for anyone still standing.",
        },
      ],
      story: [
        {
          title: "The Bandra years",
          date: "1996 – 2014",
          text: "Born at Holy Family, raised on Carter Road, banned from singing on the school bus (twice).",
          mediaId: "s1",
        },
        {
          title: "Delhi, then everywhere",
          date: "2014 – 2021",
          text: "Miranda House, a first job in Gurgaon, and a passport that finally collected some stamps.",
          mediaId: "s2",
        },
        {
          title: "Home, and louder",
          date: "2021 – now",
          text: "Back in Mumbai with a very rude cat, and planning this party a full year early.",
          mediaId: "s3",
        },
      ],
      gallery: ["g1", "g2", "g3", "g4", "g5", "g6"],
      rsvp: { enabled: true, deadline: dayIn(30), note: "So we know how many glasses to fill." },
      contacts: [
        { name: "Kabir Menon", phone: "+91 98200 00000", label: "Partner in crime" },
        { name: "Tanvi Rao", phone: "+91 99300 00000", label: "Directions and plus-ones" },
      ],
      compliments: {
        names: ["Nani: Shobha Iyer", "The Menon family, Kochi", "Rao family, Pune", "The Bandra Sunday Football lot"],
      },
      theme: { palette: "hot-pink" },
      hiddenSections: [],
    },
    {
      cover: demoPhoto("sparkler-hands"),
      s1: demoPhoto("swings"),
      s2: demoPhoto("hot-air-balloons"),
      s3: demoPhoto("string-lights-terrace"),
      g1: demoPhoto("stage-lights"),
      g2: demoPhoto("sparkler"),
      g3: demoPhoto("concert-crowd"),
      g4: demoPhoto("bokeh-colour"),
      g5: demoPhoto("light-ring"),
      g6: demoPhoto("fireworks-colour"),
    },
  );
}
