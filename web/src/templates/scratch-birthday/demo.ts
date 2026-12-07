import { dayIn, demoPhoto, demoSite, inDays } from "../kit/demo";
import type { ViewableSite } from "../kit/types";
import { meta } from "./meta";

/**
 * Sample site for /templates/birthday-scratch/preview: Rhea's thirtieth on a
 * rooftop in Koregaon Park, Pune, and a slow brunch the morning after.
 */
export function demo(): ViewableSite {
  return demoSite(
    meta,
    {
      schemaVersion: 1,
      hero: {
        title: "Rhea turns 30",
        subtitle: "One rooftop, one cake, and you’re on the list.",
        coverMediaId: "cover",
      },
      hosts: [{ name: "Kabir Kulkarni & the Baner gang", role: "Brother and chief organiser" }],
      message:
        "Thirty, and finally owning a pressure cooker. Come up to the roof, eat too much cake and dance badly with us while the city lights come on.",
      events: [
        {
          id: "rooftop",
          name: "Rooftop party",
          startsAt: inDays(26, "20:00"),
          endsAt: inDays(26, "23:59"),
          venueName: "Skyline Terrace",
          address: "Lane 7, Koregaon Park, Pune",
          dressCode: "Something that sparkles",
          notes: "Lift to the 9th floor, then one flight of stairs. Follow the music.",
        },
        {
          id: "brunch",
          name: "Recovery brunch",
          startsAt: inDays(27, "11:30"),
          venueName: "The Garden Café",
          address: "Lane 5, Koregaon Park, Pune",
          notes: "Pancakes, filter coffee and absolutely no speeches.",
        },
      ],
      story: [
        { title: "Born in Pune, loudly", date: "1996", text: "Sassoon Hospital, 3 am. The nurses still talk about the volume." },
        { title: "First solo trip", date: "2015", text: "Goa by sleeper bus with forty rupees and a borrowed backpack." },
        { title: "Back home, for good", date: "2024", text: "Bombay was fun. Pune had the better vada pav." },
      ],
      gallery: ["g1", "g2", "g3", "g4", "g5"],
      rsvp: { enabled: true, deadline: dayIn(18), note: "So we know how much cake to order." },
      contacts: [
        { name: "Kabir Kulkarni", phone: "+91 98220 00000", label: "Brother, has the guest list" },
        { name: "Tanvi Deshpande", phone: "+91 97300 00000", label: "Best friend, has the cake" },
      ],
      compliments: {
        names: ["Aai & Baba", "Ajji, who wants a photo with everyone", "The Baner WhatsApp group", "Office desk 4B"],
      },
      theme: { palette: "pista" },
      hiddenSections: [],
    },
    {
      cover: demoPhoto("sparkler"),
      g1: demoPhoto("string-lights-terrace"),
      g2: demoPhoto("concert-crowd"),
      g3: demoPhoto("table-spread"),
      g4: demoPhoto("fireworks-colour"),
      g5: demoPhoto("bokeh-colour"),
    },
  );
}
