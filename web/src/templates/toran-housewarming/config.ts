/**
 * Everything about Toran that is not the owner's content: palettes, the words
 * the template says itself, and motion timing. Owner content (names, events,
 * photos…) comes from InvitationContent through model.ts.
 */

export interface ToranPalette {
  /** Lime-washed wall — every reading surface. */
  wall: string;
  wallShade: string;
  /** Floor — red oxide or kota stone. */
  floor: string;
  floorDeep: string;
  /** Text on the floor. */
  onFloor: string;
  /** Door, frames, dining table. */
  wood: string;
  woodLit: string;
  woodDeep: string;
  brass: string;
  brassLit: string;
  brassDeep: string;
  marigold: string;
  marigoldDeep: string;
  leaf: string;
  leafDeep: string;
  /** Shubh-Labh, times, dates — large text only. */
  kumkum: string;
  /** Chits, register, photo mats. */
  paper: string;
  ink: string;
  inkSoft: string;
  /** Lamplight inside the house. */
  glow: string;
  glowDeep: string;
  /** Block-printed runner on the table. */
  runner: string;
  runnerPrint: string;
}

export const PALETTES: Record<string, ToranPalette> = {
  teak: {
    wall: "#ECCB97",
    wallShade: "#D9B077",
    floor: "#8C3B22",
    floorDeep: "#5F2412",
    onFloor: "#F8E6C6",
    wood: "#7B4321",
    woodLit: "#A0602F",
    woodDeep: "#4B2512",
    brass: "#CFA041",
    brassLit: "#F2D684",
    brassDeep: "#6E4C10",
    marigold: "#F5A50F",
    marigoldDeep: "#E3761A",
    leaf: "#4F7F2C",
    leafDeep: "#2F5718",
    kumkum: "#B5231B",
    paper: "#FBF1DC",
    ink: "#3A2112",
    inkSoft: "#6A4528",
    glow: "#FFE7AE",
    glowDeep: "#F0A43A",
    runner: "#F3E3C3",
    runnerPrint: "#9E2B1F",
  },
  neel: {
    wall: "#EEF0EC",
    wallShade: "#D3DBDC",
    floor: "#5D6B66",
    floorDeep: "#3D4844",
    onFloor: "#F1F3EF",
    wood: "#2C4A86",
    woodLit: "#4D6FAE",
    woodDeep: "#1A2D57",
    brass: "#CC9C3C",
    brassLit: "#F0D07C",
    brassDeep: "#6B4A12",
    marigold: "#F5A50F",
    marigoldDeep: "#E3761A",
    leaf: "#4F7F2C",
    leafDeep: "#2F5718",
    kumkum: "#B5231B",
    paper: "#FBFAF5",
    ink: "#1D2B4F",
    inkSoft: "#4A5675",
    glow: "#FFE7AE",
    glowDeep: "#F0A43A",
    runner: "#E9EEF4",
    runnerPrint: "#2C4A86",
  },
  haldi: {
    wall: "#E8B53E",
    wallShade: "#CF9A2A",
    floor: "#7E2E1E",
    floorDeep: "#561C10",
    onFloor: "#FBE7C2",
    wood: "#1F4E3A",
    woodLit: "#33705A",
    woodDeep: "#123224",
    brass: "#D8AA4C",
    brassLit: "#F5DA8E",
    brassDeep: "#5E3F0C",
    marigold: "#F08A12",
    marigoldDeep: "#D9581A",
    leaf: "#3E7A2A",
    leafDeep: "#24521A",
    kumkum: "#B01E17",
    paper: "#FFF6E0",
    ink: "#2B1F0C",
    inkSoft: "#5A3E14",
    glow: "#FFE9B0",
    glowDeep: "#F2A23A",
    runner: "#FFF1D2",
    runnerPrint: "#1F4E3A",
  },
};

export const DEFAULT_PALETTE = "teak";

export function paletteFor(name: string | undefined): ToranPalette {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

const kebab = (key: string) => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** CSS custom properties for a palette (`--tr-wall`, `--tr-wood-lit`…), set on the template root. */
export function paletteVars(palette: ToranPalette): Record<string, string> {
  return Object.fromEntries(Object.entries(palette).map(([key, value]) => [`--tr-${kebab(key)}`, value]));
}

/** Words the template says itself. Owner content never lives here. */
export const COPY = {
  shubh: "शुभ",
  labh: "लाभ",
  gateHint: "Tap the door to come in",
  gateOpenLabel: "Open the door and come in",
  plateLabel: "The family",
  calendarCaption: "Mark the day",
  countdownUntil: "until the",
  countdownUnits: { days: ["day", "days"], hours: ["hour", "hours"], minutes: ["min", "min"], seconds: ["sec", "sec"] },
  countdownWaiting: "Counting the days",
  countdownLive: "It’s today — the door is open.",
  countdownPast: "Thank you for blessing our home.",
  eventsHeading: "When to come",
  whenLabel: "When",
  whereLabel: "Where",
  dressCodeLabel: "Wear",
  directionsLabel: "Directions",
  calendarLabel: "Add to calendar",
  storyHeading: "How we got here",
  galleryHeading: "On our walls",
  rsvpHeading: "Will you come?",
  rsvpDeadlinePrefix: "Please reply by",
  rsvpClosed: "Replies are closed now. We hope to see you at the door.",
  rsvpName: "Your name",
  rsvpReply: "Your reply",
  rsvpPhone: "Phone (optional)",
  rsvpNote: "A note for the family (optional)",
  rsvpGuests: "How many of you are coming?",
  rsvpChoices: {
    ATTENDING: "We’ll be there",
    MAYBE: "Not sure yet",
    NOT_ATTENDING: "Can’t come, sending love",
  },
  rsvpSend: "Send my reply",
  rsvpSending: "Sending…",
  rsvpThanks: "Thank you",
  rsvpThanksLine: {
    ATTENDING: "We’ll keep a seat for you at the table.",
    MAYBE: "We hope you can make it. You can change your reply any time.",
    NOT_ATTENDING: "You’ll be missed. Thank you for letting us know.",
  },
  rsvpChange: "Change my reply",
  rsvpFewer: "One fewer",
  rsvpMore: "One more",
  contactsHeading: "Can’t find us? Call",
  callLabel: "Call",
  whatsappLabel: "WhatsApp",
  closingHindi: "शुभ गृह प्रवेश",
  closing: "Our door is open for you.",
  madeWith: "Made with WelcomeMe",
} as const;

/** Motion — one vocabulary for the whole template (DESIGN.md). */
export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;
/** A heavy door: starts slowly, swings, settles. */
export const EASE_DOOR = [0.6, 0.04, 0.2, 1] as const;
