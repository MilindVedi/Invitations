/**
 * Everything about the Instant template that is not the owner's content:
 * palettes, the words the template says itself, and the timing of the print.
 * The owner's content comes from InvitationContent through model.ts.
 *
 * To make a variant: add a palette here (and to meta.ts) and select it with
 * `content.theme.palette`.
 */

export interface InstantPalette {
  /** The scrapbook page. */
  paper: string;
  /** A shade deeper: the paper's fibres, quiet fills. */
  paperDeep: string;
  ink: string;
  inkSoft: string;
  /** Small coloured text and the one solid button; passes 4.5:1 on paper and on film. */
  accentText: string;
  /** Doodles, pins, the camera's band — graphics only, never small text. */
  accent: string;
  /** The instant photo's white border, cards and notes. */
  film: string;
  /** The camera body. */
  camera: string;
  /** The stripe across the camera and its shutter button. */
  band: string;
  /** Washi tape colours, cycled. Drawn translucent over the page. */
  tapes: string[];
  /** Developed colour fields for photos that have no picture: [from, to] pairs, cycled. */
  fields: [string, string][];
  /** Colour of a doodle drawn on a colour field. */
  fieldInk: string;
}

export const PALETTES: Record<string, InstantPalette> = {
  kraft: {
    paper: "#D9BD94",
    paperDeep: "#C6A579",
    ink: "#2A1C12",
    inkSoft: "#5B4331",
    accentText: "#8C0F25",
    accent: "#B3122E",
    film: "#FBF8F1",
    camera: "#F4EDE0",
    band: "#B3122E",
    tapes: ["#E9A9B1", "#F1D27A", "#A9C7C0"],
    fields: [
      ["#B3122E", "#E9774F"],
      ["#E9A23B", "#F3D9A6"],
      ["#6E8B7E", "#C9D8C4"],
      ["#4B2A1C", "#B06A4A"],
    ],
    fieldInk: "#FBF8F1",
  },
  blush: {
    paper: "#F2D4CC",
    paperDeep: "#E6BCB1",
    ink: "#1C2440",
    inkSoft: "#4A4E68",
    accentText: "#A0233F",
    accent: "#D9566E",
    film: "#FFFDF9",
    camera: "#1C2440",
    band: "#D9566E",
    tapes: ["#9FB2DA", "#F7C6A3", "#E58C9E"],
    fields: [
      ["#1C2440", "#5A6A9E"],
      ["#D9566E", "#F4B0A6"],
      ["#7C8FC4", "#D5DDF1"],
      ["#B5425C", "#F0C8B6"],
    ],
    fieldInk: "#FFFDF9",
  },
  mint: {
    paper: "#D3E8DB",
    paperDeep: "#BBD9C6",
    ink: "#1B2A24",
    inkSoft: "#42564D",
    accentText: "#B02C16",
    accent: "#E4462E",
    film: "#FFFDF8",
    camera: "#E4462E",
    band: "#FFFDF8",
    tapes: ["#F5A08E", "#F4DA79", "#8FC7B0"],
    fields: [
      ["#E4462E", "#F6A15A"],
      ["#2F6B55", "#8DC3A8"],
      ["#F2C14E", "#FBE7B2"],
      ["#1B2A24", "#4F7A68"],
    ],
    fieldInk: "#FFFDF8",
  },
};

export const DEFAULT_PALETTE = "kraft";

export function paletteFor(name: string | undefined): InstantPalette {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

/** CSS custom properties for a palette, set on the template root. */
export function paletteVars(p: InstantPalette): Record<string, string> {
  return {
    "--in-paper": p.paper,
    "--in-paper-deep": p.paperDeep,
    "--in-ink": p.ink,
    "--in-ink-soft": p.inkSoft,
    "--in-accent-text": p.accentText,
    "--in-accent": p.accent,
    "--in-film": p.film,
    "--in-camera": p.camera,
    "--in-band": p.band,
    "--in-field-ink": p.fieldInk,
  };
}

/** Words the template says itself. Owner content never lives here. */
export const COPY = {
  and: "and",
  open: "Open the invitation",
  familiesHeading: "With love from our families",
  countdownUntil: "until the",
  countdownLive: "It’s happening right now!",
  countdownPast: "Thank you for celebrating with us",
  countdownUnits: { days: ["day", "days"], hours: ["hour", "hours"], minutes: ["min", "mins"], seconds: ["sec", "secs"] },
  storyHeading: "How we got here",
  eventsHeading: "The plan",
  galleryHeading: "More snapshots",
  galleryHint: "Tap a photo to pick it up",
  rsvpHeading: "Will you come?",
  rsvpDeadlinePrefix: "Please reply by",
  rsvpClosed: "Replies are closed now. We hope to see you there!",
  rsvpName: "Your name",
  rsvpChoiceLegend: "Your reply",
  rsvpChoices: {
    ATTENDING: "Count me in",
    MAYBE: "Not sure yet",
    NOT_ATTENDING: "Can’t make it",
  },
  rsvpGuests: "How many of you are coming?",
  rsvpFewer: "One fewer guest",
  rsvpMore: "One more guest",
  rsvpPhone: "Phone (optional)",
  rsvpNote: "A note for the couple (optional)",
  rsvpSend: "Send reply",
  rsvpSending: "Sending…",
  rsvpThanks: "Got it, thank you",
  rsvpThanksLine: {
    ATTENDING: "You’re on the list. Bring your best smile for the photos.",
    MAYBE: "We hope you can make it. You can change your reply any time.",
    NOT_ATTENDING: "We’ll miss you. Thanks for letting us know.",
  },
  rsvpChange: "Change reply",
  contactsHeading: "Questions? Call us",
  call: "Call",
  whatsapp: "WhatsApp",
  closing: "See you there!",
  closingLine: "We can’t wait to celebrate with you",
  closingSignoff: "Love",
  directions: "Directions",
  calendar: "Add to calendar",
  dressCode: "Wear",
  madeWith: "Made with WelcomeMe",
} as const;

/**
 * The print, in ms from pressing open. The CSS reads these as custom
 * properties (see TIMING_VARS) so the whole sequence is tuned here.
 */
export const TIMING = {
  /** The motor pushes the photo out of the slot. */
  eject: 1250,
  /** It drops into your hand and settles at a slight angle. */
  settleAt: 1250,
  settle: 420,
  /** Milky haze clears, the picture comes up through it. */
  developAt: 1100,
  develop: 3000,
  /** Caption written in the border, line by line. */
  writeAt: 1900,
  writeLine: 760,
  /** Subtitle, date and place under the photo. */
  metaAt: 3500,
  /** Stage becomes "open": nothing is animating any more. */
  done: 4600,
} as const;

export function timingVars(): Record<string, string> {
  return {
    "--in-t-eject": `${TIMING.eject}ms`,
    "--in-t-settle-at": `${TIMING.settleAt}ms`,
    "--in-t-settle": `${TIMING.settle}ms`,
    "--in-t-develop-at": `${TIMING.developAt}ms`,
    "--in-t-develop": `${TIMING.develop}ms`,
    "--in-t-write-at": `${TIMING.writeAt}ms`,
    "--in-t-write": `${TIMING.writeLine}ms`,
    "--in-t-meta-at": `${TIMING.metaAt}ms`,
  };
}

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
