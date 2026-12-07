/**
 * Everything about the Milestone template that is not the owner's content:
 * palettes, the words the template says itself, and motion timing. The
 * owner's content comes from InvitationContent through model.ts.
 */

export interface MilestonePalette {
  /** Page ground. */
  ground: string;
  /** Bands (countdown) and the inset of quiet panels. */
  groundDeep: string;
  ink: string;
  inkSoft: string;
  /** Small coloured text — times, dates, labels. Passes 4.5:1 on ground and groundDeep. */
  accent: string;
  /** The age numeral. */
  age: string;
  /** Brass fittings: the counter housing, rules, buttons. */
  brass: string;
  brassLit: string;
  brassDeep: string;
  /** Text on a brass button. */
  onBrass: string;
  /** Counter drums and their figures. */
  drum: string;
  drumInk: string;
  /** The album page behind the gallery. */
  album: string;
}

export const PALETTES: Record<string, MilestonePalette> = {
  van: {
    ground: "#1E3328",
    groundDeep: "#162A20",
    ink: "#F3EAD6",
    inkSoft: "#C9C4AE",
    accent: "#DDBB70",
    age: "#E6C882",
    brass: "#C49A4A",
    brassLit: "#EBD08F",
    brassDeep: "#7A5A22",
    onBrass: "#1B2B22",
    drum: "#F2E9D5",
    drumInk: "#1D2A22",
    album: "#14130F",
  },
  kumkum: {
    ground: "#5B1A20",
    groundDeep: "#481319",
    ink: "#F8EDDD",
    inkSoft: "#E6CDBE",
    accent: "#EDC67F",
    age: "#F0CF8E",
    brass: "#CFA257",
    brassLit: "#F0D493",
    brassDeep: "#7E5A24",
    onBrass: "#3A0F14",
    drum: "#F6ECDB",
    drumInk: "#3A1015",
    album: "#1A1210",
  },
  pital: {
    ground: "#EEE4CF",
    groundDeep: "#E4D7BC",
    ink: "#2D2118",
    inkSoft: "#5E4E42",
    accent: "#7A5516",
    age: "#2D2118",
    brass: "#B08A43",
    brassLit: "#E1C682",
    brassDeep: "#6E5220",
    onBrass: "#21170F",
    drum: "#2D2118",
    drumInk: "#F1E6CF",
    album: "#221D18",
  },
};

export const DEFAULT_PALETTE = "van";

export function paletteFor(name: string | undefined): MilestonePalette {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

/** CSS custom properties for a palette, set on the template root. */
export function paletteVars(p: MilestonePalette): Record<string, string> {
  return {
    "--ms-ground": p.ground,
    "--ms-ground-deep": p.groundDeep,
    "--ms-ink": p.ink,
    "--ms-ink-soft": p.inkSoft,
    "--ms-accent": p.accent,
    "--ms-age": p.age,
    "--ms-brass": p.brass,
    "--ms-brass-lit": p.brassLit,
    "--ms-brass-deep": p.brassDeep,
    "--ms-on-brass": p.onBrass,
    "--ms-drum": p.drum,
    "--ms-drum-ink": p.drumInk,
    "--ms-album": p.album,
  };
}

/** Words the template says itself. Owner content never lives here. */
export const COPY = {
  and: "and",
  skip: "Skip to the invitation",
  counterLabel: "Year counter",
  hostsHeading: "Hosted with love by",
  countdownUntil: "Until the",
  countdownLive: "The celebration has begun",
  countdownPast: "Thank you for celebrating with us",
  countdownUnits: { days: ["day", "days"], hours: ["hour", "hours"], minutes: ["minute", "minutes"], seconds: ["second", "seconds"] },
  storyHeading: "Through the years",
  eventsHeading: "The day",
  galleryHeading: "From the family album",
  rsvpHeading: "Will you join us?",
  rsvpDeadlinePrefix: "Kindly reply by",
  rsvpClosed: "Replies are closed now. We hope to see you there.",
  rsvpName: "Your name",
  rsvpChoiceLegend: "Your reply",
  rsvpChoices: {
    ATTENDING: "We’ll be there",
    MAYBE: "Not sure yet",
    NOT_ATTENDING: "Sorry, we can’t come",
  },
  rsvpGuests: "How many of you are coming?",
  rsvpFewer: "One fewer guest",
  rsvpMore: "One more guest",
  rsvpPhone: "Phone (optional)",
  rsvpNote: "A wish or a note (optional)",
  rsvpSend: "Send reply",
  rsvpSending: "Sending…",
  rsvpThanks: "Thank you",
  rsvpThanksLine: {
    ATTENDING: "Your place is kept. We look forward to seeing you.",
    MAYBE: "We hope you can make it. You can change your reply any time.",
    NOT_ATTENDING: "You’ll be missed. Thank you for letting us know.",
  },
  rsvpChange: "Change reply",
  contactsHeading: "For anything you need",
  call: "Call",
  whatsapp: "WhatsApp",
  closing: "We would be honoured by your presence.",
  directions: "Directions",
  calendar: "Add to calendar",
  dressCode: "Dress",
  madeWith: "Made with WelcomeMe",
} as const;

/**
 * Motion (see DESIGN.md). Times in ms. The roll's length grows with the
 * number of years it covers, between rollMin and rollMax.
 */
export const TIMING = {
  /** Pause on the birth year before the counter starts to turn. */
  hold: 650,
  rollMin: 2000,
  rollMax: 3600,
  rollPerYear: 24,
  /** After the counter arrives: age, name, then the rest, staggered in CSS. */
  settle: 1500,
} as const;

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
