/**
 * Everything about Silver Screen that is not the owner's content: palettes,
 * the words the template says itself, and motion timing. Names, events and
 * photos come from InvitationContent (model.ts).
 */

export interface CinemaPalette {
  /** The auditorium — the page background. */
  house: string;
  houseLit: string;
  houseDeep: string;
  velvet: string;
  velvetLit: string;
  velvetDeep: string;
  brass: string;
  brassLight: string;
  brassDeep: string;
  /** Text on the dark house. */
  cream: string;
  creamSoft: string;
  ticket: string;
  ticketShade: string;
  ticketInk: string;
  ticketInkSoft: string;
  bulb: string;
  /** The projection screen with no photo. */
  screen: string;
  screenLight: string;
}

export const PALETTES: Record<string, CinemaPalette> = {
  regal: {
    house: "#2A1912",
    houseLit: "#3B261C",
    houseDeep: "#1A0E0A",
    velvet: "#8C1427",
    velvetLit: "#B8293D",
    velvetDeep: "#470812",
    brass: "#C9A251",
    brassLight: "#EBD49A",
    brassDeep: "#8E6A2A",
    cream: "#F3E6C9",
    creamSoft: "#CDBB9C",
    ticket: "#F1E3C2",
    ticketShade: "#E2CFA6",
    ticketInk: "#9B1B2C",
    ticketInkSoft: "#6B4A3A",
    bulb: "#FFE6A3",
    screen: "#1E120E",
    screenLight: "#5A3A28",
  },
  matinee: {
    house: "#0F2E2E",
    houseLit: "#173F3E",
    houseDeep: "#081D1D",
    velvet: "#C2503C",
    velvetLit: "#E07258",
    velvetDeep: "#6E2418",
    brass: "#D8B36A",
    brassLight: "#F0DAA6",
    brassDeep: "#8F6E2E",
    cream: "#F5ECD8",
    creamSoft: "#B9CFC8",
    ticket: "#F5ECD8",
    ticketShade: "#E6D8BA",
    ticketInk: "#0F5F5A",
    ticketInkSoft: "#4F5E58",
    bulb: "#FFE9B0",
    screen: "#0C2222",
    screenLight: "#2F5A55",
  },
  "silver-jubilee": {
    house: "#26272B",
    houseLit: "#34353A",
    houseDeep: "#18191C",
    velvet: "#6E6F75",
    velvetLit: "#9A9BA1",
    velvetDeep: "#36373B",
    brass: "#CDAA55",
    brassLight: "#E9D69C",
    brassDeep: "#8A6E2C",
    cream: "#EDEBE5",
    creamSoft: "#B8B6AF",
    ticket: "#E9E7E1",
    ticketShade: "#D6D3CB",
    ticketInk: "#2C2D31",
    ticketInkSoft: "#5E5F63",
    bulb: "#FFE7A6",
    screen: "#1C1D20",
    screenLight: "#4E4F55",
  },
};

export const DEFAULT_PALETTE = "regal";

export function paletteFor(name: string | undefined): CinemaPalette {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

/** CSS custom properties for a palette, set on the template root. */
export function paletteVars(p: CinemaPalette): Record<string, string> {
  return {
    "--ss-house": p.house,
    "--ss-house-lit": p.houseLit,
    "--ss-house-deep": p.houseDeep,
    "--ss-velvet": p.velvet,
    "--ss-velvet-lit": p.velvetLit,
    "--ss-velvet-deep": p.velvetDeep,
    "--ss-brass": p.brass,
    "--ss-brass-light": p.brassLight,
    "--ss-brass-deep": p.brassDeep,
    "--ss-cream": p.cream,
    "--ss-cream-soft": p.creamSoft,
    "--ss-ticket": p.ticket,
    "--ss-ticket-shade": p.ticketShade,
    "--ss-ticket-ink": p.ticketInk,
    "--ss-ticket-ink-soft": p.ticketInkSoft,
    "--ss-bulb": p.bulb,
    "--ss-screen": p.screen,
    "--ss-screen-light": p.screenLight,
  };
}

/** Words the template says itself. Owner content never lives here. */
export const COPY = {
  marquee: "Now showing",
  openTicket: "Start the show",
  openTicketSmall: "Admit all",
  openHint: "Tap the ticket to part the curtains",
  openLabel: "Open the invitation: part the curtains",
  /** "25 years of" — used when the milestone is a plain number. */
  milestoneYears: (years: string) => `${years} years of`,
  countdownHeading: "Showtime in",
  countdownUnits: { days: "days", day: "day", hours: "hrs", minutes: "min", seconds: "sec" },
  countdownUntil: "until the",
  countdownLive: "The show has begun",
  countdownPast: "Thank you for coming to the show",
  storyHeading: "The story so far",
  eventsHeading: "Show timings",
  dressCodeLabel: "Dress code",
  directionsLabel: "Directions",
  calendarLabel: "Add to calendar",
  galleryHeading: "Stills",
  rsvpHeading: "Reserve your seats",
  rsvpDeadlinePrefix: "Please reply by",
  rsvpClosed: "Replies are closed. We hope to see you at the show.",
  rsvpName: "Your name",
  rsvpReply: "Your reply",
  rsvpChoices: {
    ATTENDING: "We’ll be there",
    MAYBE: "Not sure yet",
    NOT_ATTENDING: "Can’t make it",
  },
  rsvpGuests: "How many seats?",
  rsvpFewer: "One seat fewer",
  rsvpMore: "One seat more",
  rsvpPhone: "Phone (optional)",
  rsvpNote: "A note for the couple (optional)",
  rsvpSend: {
    ATTENDING: "Reserve my seats",
    MAYBE: "Send my reply",
    NOT_ATTENDING: "Send my regrets",
  },
  rsvpSending: "Sending…",
  stubAdmit: "Admit",
  stubClass: "Balcony",
  stubNumber: "No.",
  stubMaybe: "Pencilled in",
  stubRegrets: "With regrets",
  stubTorn: "Your stub",
  rsvpThanks: "Thank you",
  rsvpThanksLine: {
    ATTENDING: "Your seats are kept. See you at the show.",
    MAYBE: "We’ve pencilled you in. Change your reply any time.",
    NOT_ATTENDING: "You’ll be missed. Thank you for letting us know.",
  },
  rsvpChange: "Change my reply",
  contactsHeading: "Box office",
  contactsLine: "Call or message for directions, timings or anything else.",
  call: "Call",
  whatsapp: "WhatsApp",
  /** "The picture isn't over yet" — the line every Bombay audience knows. */
  closing: "Picture abhi baaki hai…",
  closingLine: "The story continues. Thank you for being part of it.",
  closingSignoff: "With love",
  madeWith: "Made with WelcomeMe",
} as const;

/** Motion — one vocabulary for the whole template (see DESIGN.md). */
export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;

/** How long the opening runs before the page is handed over (ms) — matches cinema.css. */
export const OPENING_MS = 3600;

/** Bulbs around the sign: per long side and per short side. */
export const BULBS = { across: 15, down: 3 } as const;
