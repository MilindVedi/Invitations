/**
 * Everything about the Jharokha template that is not the owner's content:
 * palettes, the words the template itself says, and motion timing. The owner's
 * content (names, events, photos…) comes from InvitationContent — see model.ts.
 *
 * To make a variant: add a palette here and select it with
 * `content.theme.palette`; change copy here and every site using the template
 * follows.
 */

export interface RoyalPalette {
  velvet: string;
  velvetLit: string;
  velvetDeep: string;
  garnet: string;
  garnetLit: string;
  zari: string;
  zariLight: string;
  zariDeep: string;
  khadi: string;
  khadiShade: string;
  ink: string;
  inkSoft: string;
  /** Wax seal body (top-lit and shadow). */
  waxLit: string;
  wax: string;
  waxDeep: string;
}

export const PALETTES: Record<string, RoyalPalette> = {
  burgundy: {
    velvet: "#4A0C17",
    velvetLit: "#6E1626",
    velvetDeep: "#2B0610",
    garnet: "#8C1D2F",
    garnetLit: "#B23A4E",
    zari: "#C8A35F",
    zariLight: "#E9D3A0",
    zariDeep: "#8A6526",
    khadi: "#F6EEDF",
    khadiShade: "#EBDDC4",
    ink: "#3A1018",
    inkSoft: "#6B3A41",
    waxLit: "#B3283C",
    wax: "#86142A",
    waxDeep: "#4E0815",
  },
  emerald: {
    velvet: "#0D3B2E",
    velvetLit: "#17573F",
    velvetDeep: "#06231A",
    garnet: "#7E1C2C",
    garnetLit: "#A93B4C",
    zari: "#CDAA63",
    zariLight: "#EBD7A6",
    zariDeep: "#866224",
    khadi: "#F5EFE1",
    khadiShade: "#E8DEC7",
    ink: "#1E2A22",
    inkSoft: "#4A5A4F",
    waxLit: "#B3283C",
    wax: "#86142A",
    waxDeep: "#4E0815",
  },
};

export const DEFAULT_PALETTE = "burgundy";

export function paletteFor(name: string | undefined): RoyalPalette {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

/** CSS custom properties for a palette, set on the template root. */
export function paletteVars(palette: RoyalPalette): Record<string, string> {
  return {
    "--rv-velvet": palette.velvet,
    "--rv-velvet-lit": palette.velvetLit,
    "--rv-velvet-deep": palette.velvetDeep,
    "--rv-garnet": palette.garnet,
    "--rv-garnet-lit": palette.garnetLit,
    "--rv-zari": palette.zari,
    "--rv-zari-light": palette.zariLight,
    "--rv-zari-deep": palette.zariDeep,
    "--rv-khadi": palette.khadi,
    "--rv-khadi-shade": palette.khadiShade,
    "--rv-ink": palette.ink,
    "--rv-ink-soft": palette.inkSoft,
    "--rv-wax-lit": palette.waxLit,
    "--rv-wax": palette.wax,
    "--rv-wax-deep": palette.waxDeep,
  };
}

/** Words the template says itself. Owner content never lives here. */
export const COPY = {
  envelopeInvited: "You are invited to the engagement of",
  envelopeHint: "Press the seal to open",
  envelopeOpenLabel: "Open the invitation",
  blessingsHeading: "With the blessings of",
  countdownUntil: "until the",
  countdownLive: "The celebration has begun",
  countdownPast: "Thank you for celebrating with us",
  storyHeading: "How it began",
  eventsHeading: "The celebrations",
  galleryHeading: "Moments",
  galleryPrevious: "Previous photograph",
  galleryNext: "Next photograph",
  rsvpHeading: "Will you join us?",
  rsvpDeadlinePrefix: "Kindly reply by",
  rsvpClosed: "Replies are closed. We hope to see you there.",
  rsvpName: "Your name",
  rsvpPhone: "Phone (optional)",
  rsvpNote: "A note for the couple (optional)",
  rsvpGuests: "How many of you?",
  rsvpChoices: {
    ATTENDING: "Joyfully accept",
    MAYBE: "Not sure yet",
    NOT_ATTENDING: "Regretfully decline",
  },
  rsvpSend: "Send my reply",
  rsvpSending: "Sending…",
  rsvpThanks: "Thank you",
  rsvpThanksLine: {
    ATTENDING: "Your place is saved. We can’t wait to see you.",
    MAYBE: "We hope you can make it. Change your reply any time.",
    NOT_ATTENDING: "You will be missed. Thank you for letting us know.",
  },
  rsvpChange: "Change my reply",
  rsvpFewer: "One fewer",
  rsvpMore: "One more",
  contactsHeading: "If you need anything",
  closing: "We can’t wait to celebrate with you",
  closingSignoff: "With love",
  mapsLabel: "Open in Maps",
  calendarLabel: "Add to calendar",
  dressCodeLabel: "Dress",
  madeWith: "Made with WelcomeMe",
} as const;

/** Motion — one vocabulary for the whole template (see DESIGN.md). */
export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;
export const EASE_OUT_CSS = "cubic-bezier(0.23, 1, 0.32, 1)";
export const EASE_IN_OUT_CSS = "cubic-bezier(0.77, 0, 0.175, 1)";

/** India Standard Time — every WelcomeMe date is shown in IST. */
export const TIME_ZONE = "Asia/Kolkata";
