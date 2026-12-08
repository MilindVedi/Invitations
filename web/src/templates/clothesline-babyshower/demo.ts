import { dayIn, demoPhoto, demoSite, inDays } from "../kit/demo";
import type { ViewableSite } from "../kit/types";
import { meta } from "./meta";

/**
 * Sample site for /templates/babyshower-clothesline/preview: Meher & Kabir's
 * godh bharai on the family's rooftop in the old city of Jaipur, then an
 * evening of chai and songs on the same terrace.
 */
export function demo(): ViewableSite {
  return demoSite(
    meta,
    {
      schemaVersion: 1,
      hero: {
        title: "Meher & Kabir",
        subtitle: "are expecting their first little one",
        coverMediaId: "cover",
      },
      hosts: [
        { name: "Meher", role: "Mom-to-be" },
        { name: "Kabir", role: "Dad-to-be" },
        { name: "Sushila & Ramesh Agarwal", role: "Dadi & Dada-to-be" },
        { name: "Neelam & Vikram Bhandari", role: "Nani & Nana-to-be" },
      ],
      message:
        "The tiny clothes have been washed, dried in the sun and folded twice by Dadi. All that’s missing is your blessing. Come up to the terrace and fill Meher’s lap with it.",
      events: [
        {
          id: "godh-bharai",
          name: "Godh Bharai",
          startsAt: inDays(26, "11:00"),
          endsAt: inDays(26, "14:30"),
          venueName: "Agarwal Haveli, rooftop",
          address: "Gangori Bazaar, Chandpole, Jaipur, Rajasthan",
          dressCode: "Leheriya, bandhej, anything sunny",
          notes: "A short puja at 11:30, then the lap-filling, then lunch under the shamiana.",
        },
        {
          id: "chai-geet",
          name: "Chai & Geet",
          startsAt: inDays(26, "17:30"),
          endsAt: inDays(26, "20:00"),
          venueName: "Agarwal Haveli, rooftop",
          address: "Gangori Bazaar, Chandpole, Jaipur, Rajasthan",
          notes: "The aunties have been rehearsing. Kites if the wind is kind.",
        },
      ],
      story: [
        {
          title: "Neighbours first",
          date: "Jaipur, 2018",
          text: "Two terraces, one wall apart. Her kite kept landing on his side.",
          mediaId: "s1",
        },
        {
          title: "A winter wedding",
          date: "December 2023",
          text: "The same rooftops, joined by a lot of marigold and one very long baraat.",
          mediaId: "s2",
        },
        {
          title: "Room for one more",
          date: "This spring",
          text: "Dadi has started knitting. Nobody has the heart to tell her it’s going to be summer.",
        },
      ],
      gallery: ["g1", "g2", "g3", "g4", "g5"],
      rsvp: { enabled: true, deadline: dayIn(18), note: "So we know how many plates of dal baati to make." },
      contacts: [
        { name: "Ritika Agarwal", phone: "+91 98290 00000", label: "Kabir’s sister" },
        { name: "Aman Bhandari", phone: "+91 94140 00000", label: "Meher’s brother" },
      ],
      compliments: {
        names: ["Bua & Phupha: Sunita & Alok Goyal", "Mama & Mami: Rohit & Pooja Bhandari", "Agarwal parivar, Jaipur", "Bhandari parivar, Udaipur"],
      },
      theme: { palette: "chuna" },
      hiddenSections: [],
    },
    {
      cover: demoPhoto("string-lights-terrace"),
      s1: demoPhoto("yellow-doorway"),
      s2: demoPhoto("coral-flowers"),
      g1: demoPhoto("chai-cups"),
      g2: demoPhoto("swings"),
      g3: demoPhoto("cookies-flowers"),
      g4: demoPhoto("tricycle"),
      g5: demoPhoto("yellow-house"),
    },
  );
}
