/**
 * Everything about the Bandhani template that is not the owner's content:
 * palettes, the words the template says itself, and the dye's timing. The
 * owner's content comes from InvitationContent through model.ts.
 *
 * To make a variant: add a palette here (and to meta.ts) and select it with
 * `content.theme.palette`.
 */

export interface BandhaniPalette {
  /** The undyed cloth: white mulmul, warm. Also the resist dots and the centre. */
  cloth: string;
  /** Knot shadow on the undyed cloth. */
  clothShade: string;
  /** The last (darkest) dye bath — the ground of the whole page. */
  dye: string;
  /** A shade deeper: the countdown band, fields. */
  dyeDeep: string;
  /** The wet front that leads the last dye as it spreads. */
  dyeWet: string;
  /** The first dye bath — the second colour of dots (turmeric, saffron, red). */
  first: string;
  /** Text on the cloth (names in the undyed centre). */
  ink: string;
  inkSoft: string;
  /** Text on the dye. */
  paper: string;
  paperSoft: string;
  /** Small "yellow" text on the dye; passes 4.5:1. */
  accent: string;
}

export const PALETTES: Record<string, BandhaniPalette> = {
  "laal-peela": {
    cloth: "#FFF7E6",
    clothShade: "#E3D3B4",
    dye: "#B8141F",
    dyeDeep: "#8E0E17",
    dyeWet: "#760A12",
    first: "#F4B400",
    ink: "#6E0B13",
    inkSoft: "#85463A",
    paper: "#FFF3DD",
    paperSoft: "#F9D3C4",
    accent: "#FFD35C",
  },
  "rani-kesari": {
    cloth: "#FFF5EC",
    clothShade: "#E8CFC3",
    dye: "#B0125A",
    dyeDeep: "#850C43",
    dyeWet: "#6C0836",
    first: "#FF9A1F",
    ink: "#5E0A2F",
    inkSoft: "#80455C",
    paper: "#FFF0E6",
    paperSoft: "#F9CFDF",
    accent: "#FFD08A",
  },
  "hara-laal": {
    cloth: "#FFF8E8",
    clothShade: "#DCD6B6",
    dye: "#1E6B2E",
    dyeDeep: "#14501F",
    dyeWet: "#0F3F18",
    first: "#E8352B",
    ink: "#174A22",
    inkSoft: "#4D6650",
    paper: "#FFF6E0",
    paperSoft: "#D5EAC6",
    accent: "#FFD45E",
  },
};

export const DEFAULT_PALETTE = "laal-peela";

export function paletteFor(name: string | undefined): BandhaniPalette {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

/** CSS custom properties for a palette, set on the template root. */
export function paletteVars(p: BandhaniPalette): Record<string, string> {
  return {
    "--bd-cloth": p.cloth,
    "--bd-cloth-shade": p.clothShade,
    "--bd-dye": p.dye,
    "--bd-dye-deep": p.dyeDeep,
    "--bd-dye-wet": p.dyeWet,
    "--bd-first": p.first,
    "--bd-ink": p.ink,
    "--bd-ink-soft": p.inkSoft,
    "--bd-paper": p.paper,
    "--bd-paper-soft": p.paperSoft,
    "--bd-accent": p.accent,
  };
}

/** Words the template says itself. Owner content never lives here. */
export const COPY = {
  and: "and",
  open: "Open",
  openLabel: "Open the invitation",
  familiesHeading: "With the blessings of our families",
  countdownUntil: "until the",
  countdownLive: "The celebrations have begun",
  countdownPast: "Thank you for celebrating with us",
  countdownUnits: { days: ["day", "days"], hours: ["hour", "hours"], minutes: ["minute", "minutes"], seconds: ["second", "seconds"] },
  storyHeading: "How we got here",
  eventsHeading: "The celebrations",
  galleryHeading: "Glimpses",
  rsvpHeading: "Will you be there?",
  rsvpDeadlinePrefix: "Please reply by",
  rsvpClosed: "Replies are closed now. We hope to see you there.",
  rsvpName: "Your name",
  rsvpChoiceLegend: "Your reply",
  rsvpChoices: {
    ATTENDING: "We’ll be there",
    MAYBE: "Not sure yet",
    NOT_ATTENDING: "Sorry, can’t make it",
  },
  rsvpGuests: "How many of you are coming?",
  rsvpFewer: "One fewer guest",
  rsvpMore: "One more guest",
  rsvpPhone: "Phone (optional)",
  rsvpNote: "A note for the couple (optional)",
  rsvpSend: "Send reply",
  rsvpSending: "Sending…",
  /** "Thank you" in Gujarati. */
  rsvpThanksGu: "આભાર",
  rsvpThanks: "Thank you",
  rsvpThanksLine: {
    ATTENDING: "Your place is saved. Come hungry for the gol dhana.",
    MAYBE: "We hope you can make it. You can change your reply any time.",
    NOT_ATTENDING: "You’ll be missed. Thank you for letting us know.",
  },
  rsvpChange: "Change reply",
  contactsHeading: "Questions? Call us",
  call: "Call",
  whatsapp: "WhatsApp",
  /** "Padharo" — welcome, in Gujarati and Marwari alike. */
  closingGu: "પધારો",
  closing: "We can’t wait to welcome you",
  closingSignoff: "With love",
  directions: "Directions",
  calendar: "Add to calendar",
  dressCode: "Dress",
  madeWith: "Made with WelcomeMe",
} as const;

/**
 * The dye bath, in ms. The first (lighter) dye floods out from the centre,
 * the last follows with its wet front; then the names surface in the undyed
 * centre and the date settles below. Durations of the floods are in
 * bandhani.css (--bd-flood-*); these are the beats that follow them.
 */
export const TIMING = {
  /** Names begin to appear (the last dye has passed the medallion). */
  names: 1900,
  /** Subtitle, then date and place. */
  beats: [2450, 2750],
  /** Everything settled: clip paths removed, nothing animating. */
  settle: 4300,
} as const;

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
