import { dayIn, demoPhoto, demoSite, inDays } from "../kit/demo";
import type { ViewableSite } from "../kit/types";
import { meta } from "./meta";

/**
 * Sample site for /templates/babyshower-godh/preview: Gauri's dohale jevan and
 * godh bharai at her family's wada in Nashik, hosted by both families.
 */
export function demo(): ViewableSite {
  return demoSite(
    meta,
    {
      schemaVersion: 1,
      hero: {
        title: "Gauri & Aniket",
        subtitle: "are expecting their first little one",
        invocation: "॥ श्री गणेशाय नमः ॥",
        coverMediaId: "cover",
      },
      hosts: [
        { name: "Gauri", role: "Mom-to-be" },
        { name: "Aniket", role: "Dad-to-be" },
        {
          name: "Sunanda & Vasant Kulkarni",
          role: "Aaji & Ajoba-to-be, Gauri’s side",
        },
        {
          name: "Medha & Prakash Joshi",
          role: "Aaji & Ajoba-to-be, Aniket’s side",
        },
      ],
      message:
        "Gauri has been craving kairichi dal and puran poli, sometimes at midnight. Before the little one arrives, we’d love you to come, fill her lap with blessings, and stay for a long lunch.",
      events: [
        {
          id: "godh-bharai",
          name: "Dohale Jevan & Godh Bharai",
          startsAt: inDays(26, "11:00"),
          endsAt: inDays(26, "15:30"),
          venueName: "Kulkarni Wada",
          address: "Behind Kalaram Mandir, Panchavati, Nashik 422003",
          dressCode: "Paithanis and nauvaris welcome; comfortable for sitting on the floor",
          notes: "The oti bharan at 11:30, then lunch on banana leaves in the courtyard.",
        },
      ],
      story: [
        {
          title: "The news, over chaha",
          date: "June 2026",
          text: "Aniket dropped his cup. Aaji says she knew a week before anyone told her.",
        },
        {
          title: "The first kick",
          date: "October 2026",
          text: "During the Navratri garba, right on the beat.",
        },
      ],
      gallery: ["g1", "g2", "g3", "g4"],
      rsvp: {
        enabled: true,
        deadline: dayIn(18),
        note: "So we cook enough puran poli for everyone.",
      },
      contacts: [
        {
          name: "Sayali Kulkarni",
          phone: "+91 98220 00000",
          label: "Gauri’s sister",
        },
        {
          name: "Rohan Joshi",
          phone: "+91 97640 00000",
          label: "Aniket’s cousin",
        },
      ],
      compliments: {
        names: ["Kulkarni parivar, Nashik", "Joshi parivar, Pune", "Deshpande mavshi & kaka, Thane"],
      },
      theme: { palette: "haldi" },
      hiddenSections: [],
    },
    {
      cover: demoPhoto("yellow-doorway"),
      g1: demoPhoto("coral-flowers"),
      g2: demoPhoto("table-spread"),
      g3: demoPhoto("swings"),
      g4: demoPhoto("rose-tea"),
    },
  );
}
