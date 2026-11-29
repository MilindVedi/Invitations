import { dayIn, demoPhoto, demoSite, inDays } from "../kit/demo";
import type { ViewableSite } from "../kit/types";
import { meta } from "./meta";

/**
 * Sample site for /templates/wedding-phulkari/preview: a two-day Sikh wedding
 * in Ludhiana — mehndi and sangeet at the groom's family farm, the Anand Karaj
 * at the gurdwara in the morning, the reception that night.
 */
export function demo(): ViewableSite {
  return demoSite(
    meta,
    {
      schemaVersion: 1,
      hero: {
        title: "Harleen & Jaskaran",
        subtitle: "are getting married",
        invocation: "ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ",
        coverMediaId: "cover",
      },
      hosts: [
        { name: "Harleen", role: "Bride" },
        { name: "Jaskaran", role: "Groom" },
        { name: "Sardar Gurmeet Singh & Sardarni Rajinder Kaur Sandhu", role: "Parents of the bride" },
        { name: "Sardar Paramjit Singh & Sardarni Navneet Kaur Grewal", role: "Parents of the groom" },
      ],
      message:
        "With the grace of Waheguru and the blessings of our elders, we invite you to share the joy of our children’s wedding. Come for the ardaas, stay for the bhangra.",
      events: [
        {
          id: "mehndi-sangeet",
          name: "Mehndi & Sangeet",
          startsAt: inDays(48, "18:30"),
          endsAt: inDays(48, "23:30"),
          venueName: "Grewal Farms",
          address: "Pakhowal Road, Ludhiana, Punjab",
          dressCode: "Bright colours; phulkari dupattas welcome",
          notes: "Mehndi on the lawn from 6:30. The dhol starts at 8.",
        },
        {
          id: "anand-karaj",
          name: "Anand Karaj",
          startsAt: inDays(49, "09:30"),
          endsAt: inDays(49, "12:30"),
          venueName: "Gurdwara Sri Guru Singh Sabha",
          address: "Model Town, Ludhiana, Punjab",
          dressCode: "Heads covered — please carry a scarf or rumal",
          notes: "Langar follows the laavan.",
        },
        {
          id: "reception",
          name: "Reception",
          startsAt: inDays(49, "19:30"),
          venueName: "Hyatt Regency",
          address: "Ferozepur Road, Ludhiana, Punjab",
          dressCode: "Evening formal",
        },
      ],
      story: [
        {
          title: "A wrong turn in Sector 17",
          date: "Chandigarh, 2019",
          text: "She asked him the way to the bookshop. Neither of them knew it, so they looked for it together.",
          mediaId: "s1",
        },
        {
          title: "Chai that went cold",
          date: "Winter, 2022",
          text: "Two cups at a dhaba on the Kalka road, and a conversation long enough to forget them both.",
          mediaId: "s2",
        },
        {
          title: "The question at Lohri",
          date: "January, 2026",
          text: "By the bonfire, with both families pretending very hard not to watch.",
          mediaId: "s3",
        },
      ],
      gallery: ["g1", "g2", "g3", "g4", "g5", "g6"],
      rsvp: { enabled: true, deadline: dayIn(30), note: "It helps us plan the seating and the langar." },
      contacts: [
        { name: "Manpreet Sandhu", phone: "+91 98140 00000", label: "Brother of the bride" },
        { name: "Gagandeep Grewal", phone: "+91 98720 00000", label: "Cousin of the groom" },
      ],
      compliments: {
        names: [
          "Nana–Nani: S. Gurcharan Singh & Surjit Kaur Dhillon",
          "Sandhu family, Ludhiana",
          "Grewal family, Moga",
          "Bajwa family, Amritsar",
          "Uncle–Aunty: Harbhajan & Jaspreet Gill, Brampton",
        ],
      },
      theme: { palette: "bagh" },
      hiddenSections: [],
    },
    {
      cover: demoPhoto("couple-steps"),
      s1: demoPhoto("string-lights-lane"),
      s2: demoPhoto("chai-cups"),
      s3: demoPhoto("sparkler"),
      g1: demoPhoto("fireworks-colour"),
      g2: demoPhoto("coral-flowers"),
      g3: demoPhoto("sparkler-hands"),
      g4: demoPhoto("table-spread"),
      g5: demoPhoto("bokeh-colour"),
      g6: demoPhoto("firework-gold"),
    },
  );
}
