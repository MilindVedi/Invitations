import type { ViewableSite } from "../kit/types";

/**
 * Sample data for /templates/engagement-royal/preview — the same shape a real
 * site receives from the API, so the preview exercises exactly the code path a
 * guest sees. Photos are generated stand-ins (public/templates/engagement-royal/demo);
 * a real site shows the couple's own uploads.
 */
const DEMO = "/templates/engagement-royal/demo";

function inDays(days: number, time: string): string {
  const day = new Date(Date.now() + days * 86_400_000).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  return `${day}T${time}:00+05:30`;
}

export function royalDemoSite(): ViewableSite {
  return {
    state: "ACTIVE",
    slug: "preview",
    occasion: "ENGAGEMENT",
    templateKey: "engagement-royal",
    sections: ["hero", "hosts", "message", "countdown", "events", "story", "gallery", "rsvp", "contacts", "compliments"],
    rsvpOpen: true,
    trialEndsAt: null,
    media: {
      cover: `${DEMO}/cover.svg`,
      s1: `${DEMO}/diyas.svg`,
      s2: `${DEMO}/dusk.svg`,
      s3: `${DEMO}/rose.svg`,
      g1: `${DEMO}/cover.svg`,
      g2: `${DEMO}/marigold.svg`,
      g3: `${DEMO}/dusk.svg`,
      g4: `${DEMO}/jasmine.svg`,
      g5: `${DEMO}/rose.svg`,
    },
    content: {
      schemaVersion: 1,
      hero: {
        title: "Aditya & Meera",
        subtitle: "are getting engaged",
        invocation: "॥ श्री गणेशाय नमः ॥",
        coverMediaId: "cover",
      },
      hosts: [
        { name: "Aditya", role: "Groom-to-be" },
        { name: "Meera", role: "Bride-to-be" },
        { name: "Mr Rajesh & Mrs Sunita Malhotra", role: "Parents of the groom" },
        { name: "Mr Vikram & Mrs Anjali Rathore", role: "Parents of the bride" },
      ],
      message:
        "With the blessings of our elders, our families invite you to the engagement of their children. The day would not be complete without you.",
      events: [
        {
          id: "ring-ceremony",
          name: "Ring Ceremony",
          startsAt: inDays(45, "17:00"),
          endsAt: inDays(45, "19:30"),
          venueName: "Sheesh Mahal Lawns",
          address: "Amer Road, Jaipur, Rajasthan",
          dressCode: "Traditional — jewel tones",
        },
        {
          id: "dinner",
          name: "Dinner & Sangeet",
          startsAt: inDays(45, "20:00"),
          venueName: "The Durbar Hall",
          address: "Amer Road, Jaipur, Rajasthan",
          notes: "Bring your dancing shoes.",
        },
      ],
      story: [
        { title: "The first hello", date: "Diwali, 2019", text: "A friend’s rooftop party, a plate of kaju katli, and a conversation that did not end.", mediaId: "s1" },
        { title: "The long way home", date: "Winter, 2022", text: "A road trip to Jaisalmer that was meant to take two days. It took five.", mediaId: "s2" },
        { title: "The question", date: "Spring, 2026", text: "At sunset on Lake Pichola, with both families hiding behind a pillar.", mediaId: "s3" },
      ],
      gallery: ["g1", "g2", "g3", "g4", "g5"],
      rsvp: { enabled: true, deadline: inDays(30, "12:00").slice(0, 10), note: "It helps us save a place for everyone." },
      contacts: [
        { name: "Rohan Malhotra", phone: "+91 98290 00000", label: "Brother of the groom" },
        { name: "Kavya Rathore", phone: "+91 99280 00000", label: "Sister of the bride" },
      ],
      compliments: {
        names: [
          "Thakur Bhawani Singh & family, Udaipur",
          "Nana–Nani: Mahendra & Kusum Shekhawat",
          "Rathore family, Jodhpur",
          "Mehta family, Jaipur",
        ],
      },
      theme: { palette: "burgundy" },
      hiddenSections: [],
    },
  };
}
