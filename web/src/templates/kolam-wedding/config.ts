/**
 * Everything about the Kolam template that is not the owner's content:
 * palettes, the words the template says itself, and motion timing.
 * Owner content (names, events, photos…) comes from InvitationContent via model.ts.
 */

export interface KolamPalette {
  /** Threshold floor before dawn, and its lit edge. */
  floor: string;
  floorLit: string;
  /** Rice flour — the kolam. */
  flour: string;
  /** Text on the floor. */
  onFloor: string;
  onFloorSoft: string;
  /** The saree body: page ground. */
  silk: string;
  silkLit: string;
  silkDeep: string;
  /** Text on silk. */
  thread: string;
  threadSoft: string;
  /** Zari for ornament, and zari dark/light enough to be read as text on silk. */
  zari: string;
  zariText: string;
  /** The contrasting border (korvai) and the pallu ground. */
  korvai: string;
  korvaiDeep: string;
  korvaiZari: string;
  onKorvai: string;
  onKorvaiSoft: string;
  /** Dark text for light fields (RSVP inputs). */
  ink: string;
  /** Primary button. */
  button: string;
  buttonInk: string;
  jasmine: string;
  kanakambaram: string;
  leaf: string;
  leafDeep: string;
}

// Contrast (WCAG) checked for every text/ground pair below: thread, threadSoft and zariText on silk;
// onKorvai and onKorvaiSoft on korvai; onFloor on floor — all ≥ 4.5:1.
export const PALETTES: Record<string, KolamPalette> = {
  kanjeevaram: {
    floor: "#2A0A10",
    floorLit: "#5A1A1E",
    flour: "#F7F0E3",
    onFloor: "#F7EBDD",
    onFloorSoft: "#D9B98F",
    silk: "#7A1426",
    silkLit: "#94202F",
    silkDeep: "#560C1A",
    thread: "#FBF1E2",
    threadSoft: "#EBCFC0",
    zari: "#E8B95A",
    zariText: "#EDC36E",
    korvai: "#1E5A36",
    korvaiDeep: "#123F25",
    korvaiZari: "#E8B95A",
    onKorvai: "#FBF1E2",
    onKorvaiSoft: "#D6E3C8",
    ink: "#3E0812",
    button: "#E8B95A",
    buttonInk: "#3E0812",
    jasmine: "#FFFDF6",
    kanakambaram: "#F08A3C",
    leaf: "#4F8A3A",
    leafDeep: "#2E5E25",
  },
  peacock: {
    floor: "#071E2B",
    floorLit: "#14394A",
    flour: "#F3F1EA",
    onFloor: "#F1EEE6",
    onFloorSoft: "#C9B98A",
    silk: "#0F4C68",
    silkLit: "#17607E",
    silkDeep: "#0A3449",
    thread: "#F6F0E4",
    threadSoft: "#CFE0E2",
    zari: "#E3BC63",
    zariText: "#E8C574",
    korvai: "#8E1652",
    korvaiDeep: "#640E39",
    korvaiZari: "#E8C574",
    onKorvai: "#FBF0F4",
    onKorvaiSoft: "#F2CFE0",
    ink: "#082634",
    button: "#E3BC63",
    buttonInk: "#082634",
    jasmine: "#FFFDF6",
    kanakambaram: "#F08A3C",
    leaf: "#4F8A3A",
    leafDeep: "#2E5E25",
  },
  kasavu: {
    floor: "#3A1A12",
    floorLit: "#6A2E1E",
    flour: "#FBF6EA",
    onFloor: "#F8EDDF",
    onFloorSoft: "#E0C08C",
    silk: "#F1EAD8",
    silkLit: "#F8F3E7",
    silkDeep: "#E4DAC2",
    thread: "#2B2116",
    threadSoft: "#5E4E3A",
    zari: "#C49A3E",
    zariText: "#7E5A1A",
    korvai: "#B88A2E",
    korvaiDeep: "#93691C",
    korvaiZari: "#F6E7BF",
    onKorvai: "#24190E",
    onKorvaiSoft: "#3D2C17",
    ink: "#2B2116",
    button: "#2B2116",
    buttonInk: "#F8F1E1",
    jasmine: "#FFFFFF",
    kanakambaram: "#E9782E",
    leaf: "#4F8A3A",
    leafDeep: "#2E5E25",
  },
};

export const DEFAULT_PALETTE = "kanjeevaram";

export function paletteFor(name: string | undefined): KolamPalette {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

const kebab = (s: string) => s.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);

/** CSS custom properties (--kl-silk, --kl-zari-text, …) set on the template root. */
export function paletteVars(palette: KolamPalette): Record<string, string> {
  return Object.fromEntries(Object.entries(palette).map(([k, v]) => [`--kl-${kebab(k)}`, v]));
}

/** Words the template says itself. Owner content never lives here. */
export const COPY = {
  skipLabel: "Show the invitation",
  blessingsHeading: "With the blessings of our families",
  sonOf: "son of",
  daughterOf: "daughter of",
  childOf: "child of",
  weds: "weds",
  countdownUntil: "until the",
  countdownDays: ["day", "days"],
  countdownHours: ["hour", "hours"],
  countdownMinutes: ["minute", "minutes"],
  countdownLive: "The celebrations have begun",
  countdownPast: "Thank you for blessing the couple",
  eventsHeading: "The celebrations",
  when: "When",
  where: "Where",
  storyHeading: "How we met",
  galleryHeading: "Moments",
  galleryPrevious: "Previous photograph",
  galleryNext: "Next photograph",
  photoOf: "Photograph",
  rsvpHeading: "Will you be there?",
  rsvpDeadlinePrefix: "Kindly reply by",
  rsvpClosed: "Replies are closed now. We hope to see you there.",
  rsvpName: "Your name",
  rsvpReply: "Your reply",
  rsvpPhone: "Phone (optional)",
  rsvpNote: "A note for the couple (optional)",
  rsvpGuests: "How many of you are coming?",
  rsvpChoices: {
    ATTENDING: "Yes, we’ll be there",
    MAYBE: "Not sure yet",
    NOT_ATTENDING: "Sorry, we can’t come",
  },
  rsvpSend: "Send reply",
  rsvpSending: "Sending…",
  rsvpThanks: "Thank you",
  rsvpThanksLine: {
    ATTENDING: "Your place at the wedding is saved. We look forward to welcoming you.",
    MAYBE: "We hope you can make it. You can change your reply any time.",
    NOT_ATTENDING: "You will be missed. Thank you for letting us know.",
  },
  rsvpChange: "Change reply",
  rsvpFewer: "One fewer guest",
  rsvpMore: "One more guest",
  contactsHeading: "For anything you need",
  call: "Call",
  whatsapp: "WhatsApp",
  directions: "Directions",
  calendar: "Add to calendar",
  dressCode: "Dress",
  closing: "We look forward to welcoming you",
  madeWith: "Made with WelcomeMe",
} as const;

/** Motion — one vocabulary for the whole template (see DESIGN.md). */
export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;
/** The pour: the hand starts and settles, but never crawls. */
export const EASE_POUR = [0.42, 0.08, 0.36, 1] as const;

export const TIMING = {
  /** When the first dot is placed, and how long placing them all takes (s). */
  dotsAt: 0.35,
  dotsFor: 0.9,
  /** The single line. */
  lineAt: 1.2,
  lineFor: 3.8,
  /** After the loop closes: flour settles, window blooms, names arrive (ms, CSS). */
  bloomFor: 1200,
} as const;
