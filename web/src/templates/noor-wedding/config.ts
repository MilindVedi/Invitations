/**
 * Everything about the Noor template that is not the owner's content:
 * palettes, the words the template says itself, and motion timing. The
 * owner's content comes from InvitationContent through model.ts.
 *
 * To make a variant: add a palette here and select it with
 * `content.theme.palette`.
 */

export interface NoorPalette {
  /** The night: page ground, the top of the sky, raised panels. */
  ground: string;
  groundDeep: string;
  raised: string;
  /** The ground where the lamplight falls (centre of the hero). */
  lit: string;
  /** Gold (or silver) leaf: strapwork, rules, dates. */
  metal: string;
  metalLit: string;
  /** Glaze inside the stars of the tiling — a quiet second colour. */
  glaze: string;
  ink: string;
  inkSoft: string;
  /** The lamp's warmth, as "r g b" for rgb(var(--x) / a). */
  lamp: string;
  moon: string;
}

export const PALETTES: Record<string, NoorPalette> = {
  zumurrud: {
    ground: "#0B2925",
    groundDeep: "#061A17",
    raised: "#113530",
    lit: "#17403A",
    metal: "#D9B464",
    metalLit: "#F2D99A",
    glaze: "#1E5A4D",
    ink: "#F3EAD3",
    inkSoft: "#B8C9BE",
    lamp: "255 206 122",
    moon: "#F6E3AE",
  },
  shab: {
    ground: "#0D1430",
    groundDeep: "#070B1E",
    raised: "#141D40",
    lit: "#1B2650",
    metal: "#C9D1E0",
    metalLit: "#EEF2F8",
    glaze: "#2A3766",
    ink: "#EEF0F6",
    inkSoft: "#A9B2CA",
    lamp: "226 222 204",
    moon: "#F1F3F8",
  },
  gulab: {
    ground: "#4A2530",
    groundDeep: "#331820",
    raised: "#573040",
    lit: "#633746",
    metal: "#E3B877",
    metalLit: "#F7DCAA",
    glaze: "#8E5560",
    ink: "#FBEDE6",
    inkSoft: "#E3C2C3",
    lamp: "255 200 160",
    moon: "#FBE6C8",
  },
};

export const DEFAULT_PALETTE = "zumurrud";

export function paletteFor(name: string | undefined): NoorPalette {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

/** CSS custom properties for a palette, set on the template root. */
export function paletteVars(p: NoorPalette): Record<string, string> {
  return {
    "--nr-ground": p.ground,
    "--nr-ground-deep": p.groundDeep,
    "--nr-raised": p.raised,
    "--nr-lit": p.lit,
    "--nr-metal": p.metal,
    "--nr-metal-lit": p.metalLit,
    "--nr-glaze": p.glaze,
    "--nr-ink": p.ink,
    "--nr-ink-soft": p.inkSoft,
    "--nr-lamp": p.lamp,
    "--nr-moon": p.moon,
  };
}

/** Words the template says itself. Owner content never lives here. */
export const COPY = {
  and: "and",
  gateHint: "Tap the star to open",
  openLabel: "Open the invitation",
  skipLabel: "Show the invitation now",
  familiesHeading: "With the duas and blessings of our families",
  countdownUntil: "until the",
  countdownLive: "The celebrations have begun",
  countdownPast: "Thank you for celebrating with us",
  countdownUnits: { days: ["day", "days"], hours: ["hour", "hours"], minutes: ["minute", "minutes"], seconds: ["second", "seconds"] },
  storyHeading: "Our story",
  eventsHeading: "The celebrations",
  galleryHeading: "Moments",
  rsvpHeading: "Will you join us?",
  rsvpDeadlinePrefix: "Please reply by",
  rsvpClosed: "Replies are closed now. We hope to see you there.",
  rsvpName: "Your name",
  rsvpChoiceLegend: "Your reply",
  rsvpChoices: {
    ATTENDING: "Joyfully attending",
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
  rsvpThanks: "Thank you",
  rsvpThanksLine: {
    ATTENDING: "Your place is saved. We can’t wait to see you.",
    MAYBE: "We hope you can make it. You can change your reply any time.",
    NOT_ATTENDING: "You’ll be missed. Thank you for letting us know.",
  },
  rsvpChange: "Change reply",
  contactsHeading: "Questions? Call us",
  call: "Call",
  whatsapp: "WhatsApp",
  closing: "We look forward to welcoming you",
  closingSignoff: "With love",
  directions: "Directions",
  calendar: "Add to calendar",
  dressCode: "Dress",
  madeWith: "Made with WelcomeMe",
} as const;

/**
 * The opening, in ms from the tap (see DESIGN.md). The per-ring step of the
 * tiling lives in noor.css (--nr-ring-ms) so it can stay in CSS.
 */
export const TIMING = {
  /** The tiling has reached the edges of a large screen by about here. */
  openAt: 2900,
  /** Reduced motion: everything fades in together, then the page unlocks. */
  reducedOpenAt: 700,
} as const;

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
