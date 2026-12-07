import { dayIn, demoPhoto, demoSite, inDays } from "../kit/demo";
import type { ViewableSite } from "../kit/types";
import { meta } from "./meta";

/**
 * Sample site for /templates/birthday-crayon/preview: Aarav's fifth birthday,
 * an afternoon party on the society terrace at home in Aundh, Pune. The story
 * section is hidden (most children's invitations have none) but the design
 * supports it.
 */
export function demo(): ViewableSite {
  return demoSite(
    meta,
    {
      schemaVersion: 1,
      hero: {
        title: "Aarav turns 5!",
        subtitle: "Come and draw, dance and eat cake with me",
        milestone: "5",
        coverMediaId: "cover",
      },
      hosts: [
        { name: "Sneha", role: "Aai" },
        { name: "Rohan", role: "Baba" },
        { name: "Aaji & Aajoba", role: "Chief cake tasters" },
      ],
      message:
        "Aarav has drawn this invitation himself (with a little help). He’s turning five and wants all his friends on the terrace for a crayon wall, a treasure hunt and a chocolate cake with five candles. Parents are very welcome too — there will be chai.",
      events: [
        {
          id: "party",
          name: "Aarav’s birthday party",
          startsAt: inDays(26, "16:30"),
          endsAt: inDays(26, "19:30"),
          venueName: "Terrace, Sai Krupa Society",
          address: "Wing B, ITI Road, Aundh, Pune 411007",
          dressCode: "Your brightest colours",
          notes: "Treasure hunt at 5, cake at 6:30. Lift to the 7th floor, then one flight up.",
        },
      ],
      story: [
        {
          title: "First steps",
          date: "Pune, 2022",
          text: "Straight across the living room and into the crayon box.",
          mediaId: "s1",
        },
      ],
      gallery: ["g1", "g2", "g3", "g4"],
      rsvp: { enabled: true, deadline: dayIn(20), note: "So we know how many slices of cake to cut." },
      contacts: [
        { name: "Sneha Kulkarni", phone: "+91 98220 00000", label: "Aarav’s Aai" },
        { name: "Rohan Kulkarni", phone: "+91 98900 00000", label: "Aarav’s Baba" },
      ],
      compliments: {
        names: ["Kulkarni family, Aundh", "Deshpande family, Kothrud"],
      },
      theme: { palette: "classic" },
      hiddenSections: ["story"],
    },
    {
      cover: demoPhoto("tricycle"),
      s1: demoPhoto("swings"),
      g1: demoPhoto("swings"),
      g2: demoPhoto("raspberries-pastel"),
      g3: demoPhoto("strawberries"),
      g4: demoPhoto("yellow-house"),
    },
  );
}
