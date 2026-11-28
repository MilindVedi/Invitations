/**
 * Everything about the Mehendi template that is not the owner's content:
 * palettes, the words the template says itself, and motion timing. Owner
 * content comes from InvitationContent through model.ts.
 */

export interface MehendiPalette {
  paper: string;
  paperLight: string;
  paperDeep: string;
  /** Henna stain: every line, dot and button. */
  line: string;
  ink: string;
  inkSoft: string;
  /** Fresh-stain glow: the found initials and the selected RSVP answer only. */
  glow: string;
  /** Turns the stain colour into wet paste while the cone is still piping. */
  pasteFilter: string;
  /** Grain tone laid over the paper. */
  grain: string;
}

export const PALETTES: Record<string, MehendiPalette> = {
  henna: {
    paper: "#EBCDB2",
    paperLight: "#F5E2D0",
    paperDeep: "#DDB592",
    line: "#8B3412",
    ink: "#3A170A",
    inkSoft: "#6B341A",
    glow: "#C25A1C",
    pasteFilter: "brightness(0.42) saturate(0.55) hue-rotate(16deg)",
    grain: "#6B341A",
  },
  rosewood: {
    paper: "#EFD3CA",
    paperLight: "#F8E6E0",
    paperDeep: "#E2B5A9",
    line: "#7B2431",
    ink: "#3D1017",
    inkSoft: "#6E2F38",
    glow: "#C2465A",
    pasteFilter: "brightness(0.45) saturate(0.5) hue-rotate(-10deg)",
    grain: "#6E2F38",
  },
  peacock: {
    paper: "#0F3534",
    paperLight: "#16484A",
    paperDeep: "#0A2626",
    line: "#D7A35E",
    ink: "#F3E1C7",
    inkSoft: "#C8B79C",
    glow: "#F2C27A",
    pasteFilter: "brightness(0.55) saturate(0.35)",
    grain: "#F3E1C7",
  },
};

export const DEFAULT_PALETTE = "henna";

export function paletteFor(name: string | undefined): MehendiPalette {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

export function paletteVars(p: MehendiPalette): Record<string, string> {
  return {
    "--mh-paper": p.paper,
    "--mh-paper-light": p.paperLight,
    "--mh-paper-deep": p.paperDeep,
    "--mh-line": p.line,
    "--mh-ink": p.ink,
    "--mh-ink-soft": p.inkSoft,
    "--mh-glow": p.glow,
    "--mh-paste-filter": p.pasteFilter,
  };
}

/** Words the template says itself. Owner content never lives here. */
export const COPY = {
  findPrompt: { pair: "Our initials are hidden in this mehendi.", single: "An initial is hidden in this mehendi." },
  findAction: "Show me",
  findHide: "Hide them",
  findHideOne: "Hide it",
  /** "A for Arjun" — joined with ", " for a couple. */
  findFor: "for",
  mandalaLabel: "The mehendi. Tap to find the hidden initials.",
  blessingsHeading: "With the blessings of",
  eventsHeading: "The celebrations",
  countdownDays: { one: "day to go", many: "days to go" },
  countdownUntil: "until",
  countdownLive: "It has begun",
  countdownLiveLine: "The celebration is happening now",
  countdownPast: "Thank you for celebrating with us",
  storyHeading: "How it began",
  galleryHeading: "Moments",
  galleryHint: "Swipe for more",
  rsvpHeading: "Will you join us?",
  rsvpDeadlinePrefix: "Kindly reply by",
  rsvpClosed: "Replies are closed now. We hope to see you there.",
  rsvpName: "Your name",
  rsvpReply: "Your reply",
  rsvpPhone: "Phone (optional)",
  rsvpNote: "A note for the couple (optional)",
  rsvpGuests: "How many of you?",
  rsvpChoices: {
    ATTENDING: "Joyfully coming",
    MAYBE: "Not sure yet",
    NOT_ATTENDING: "Can’t make it",
  },
  rsvpSend: "Send my reply",
  rsvpSending: "Sending…",
  rsvpThanks: "Thank you",
  rsvpThanksLine: {
    ATTENDING: "Your place is saved. Come with your palms ready for mehendi.",
    MAYBE: "We hope you can make it. You can change your reply any time.",
    NOT_ATTENDING: "You will be missed. Thank you for letting us know.",
  },
  rsvpChange: "Change my reply",
  rsvpFewer: "One fewer guest",
  rsvpMore: "One more guest",
  contactsHeading: "If you need anything",
  call: "Call",
  whatsapp: "WhatsApp",
  closing: "We can’t wait to celebrate with you",
  closingSignoff: "With love,",
  directions: "Directions",
  calendar: "Add to calendar",
  dressCode: "Dress code:",
  madeWith: "Made with WelcomeMe",
} as const;

/** Motion vocabulary (see DESIGN.md). */
export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;

/** The cone's choreography, in ms. */
export const TIMING = {
  enter: 420,
  /** Inner ring, petal ring, scallop ring. */
  strokes: [640, 1450, 1000],
  hop: 230,
  exit: 460,
};
