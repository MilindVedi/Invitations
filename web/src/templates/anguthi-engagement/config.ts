/**
 * Everything about the Anguthi template that is not the owner's content:
 * palettes (surface, ink, the metal of the rings, the stone), the words the
 * template says itself, and the timing of the ring moment. The owner's
 * content comes from InvitationContent through model.ts.
 *
 * To make a variant: add a palette here and select it with
 * `content.theme.palette`.
 */

export interface AnguthiPalette {
  /** The page: calm, matte, like the card a ring is photographed on. */
  surface: string;
  /** A touch deeper — plates behind photos, the error note. */
  surfaceDeep: string;
  /** A touch lighter — the soft light pooled behind the rings. */
  surfaceLit: string;
  ink: string;
  inkSoft: string;
  /** Small coloured text (times, dates, the engraving). Passes 4.5:1 on surface. */
  accent: string;
  /** The rings' metal, darkest to brightest. */
  metalDeep: string;
  metal: string;
  metalLit: string;
  shine: string;
  /** The solitaire: body, shadow facets. */
  stone: string;
  stoneShade: string;
  /** Hairlines: rules, frames, field underlines. */
  line: string;
  /** The soft shadow the rings cast on the surface. */
  shadow: string;
}

export const PALETTES: Record<string, AnguthiPalette> = {
  champagne: {
    surface: "#EFE7DA",
    surfaceDeep: "#E5DACA",
    surfaceLit: "#F7F1E7",
    ink: "#2B241D",
    inkSoft: "#665A4D",
    accent: "#7B5C24",
    metalDeep: "#8A672B",
    metal: "#C6A15A",
    metalLit: "#F1DDA4",
    shine: "#FFF8E6",
    stone: "#FBFDFF",
    stoneShade: "#B9C7D3",
    line: "rgb(43 36 29 / 0.2)",
    shadow: "rgb(70 48 18 / 0.16)",
  },
  rosegold: {
    surface: "#F3E4DE",
    surfaceDeep: "#EAD4CB",
    surfaceLit: "#FAF0EC",
    ink: "#36201F",
    inkSoft: "#6C4D4A",
    accent: "#8B473C",
    metalDeep: "#97584A",
    metal: "#D39A86",
    metalLit: "#F7D5C6",
    shine: "#FFF3EC",
    stone: "#FFFDFC",
    stoneShade: "#D2BFC4",
    line: "rgb(54 32 31 / 0.2)",
    shadow: "rgb(90 40 34 / 0.15)",
  },
  platinum: {
    surface: "#17191E",
    surfaceDeep: "#20232A",
    surfaceLit: "#252932",
    ink: "#EDEBE7",
    inkSoft: "#A9ACB3",
    accent: "#CDD2DA",
    metalDeep: "#6F747D",
    metal: "#B9BEC6",
    metalLit: "#EEF1F5",
    shine: "#FFFFFF",
    stone: "#FFFFFF",
    stoneShade: "#8E9BAA",
    line: "rgb(237 235 231 / 0.18)",
    shadow: "rgb(0 0 0 / 0.7)",
  },
};

export const DEFAULT_PALETTE = "champagne";

export function paletteFor(name: string | undefined): AnguthiPalette {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

/** CSS custom properties for a palette, set on the template root (SVG stops read them too). */
export function paletteVars(p: AnguthiPalette): Record<string, string> {
  return {
    "--ag-surface": p.surface,
    "--ag-surface-deep": p.surfaceDeep,
    "--ag-surface-lit": p.surfaceLit,
    "--ag-ink": p.ink,
    "--ag-ink-soft": p.inkSoft,
    "--ag-accent": p.accent,
    "--ag-metal-deep": p.metalDeep,
    "--ag-metal": p.metal,
    "--ag-metal-lit": p.metalLit,
    "--ag-shine": p.shine,
    "--ag-stone": p.stone,
    "--ag-stone-shade": p.stoneShade,
    "--ag-line": p.line,
    "--ag-shadow": p.shadow,
  };
}

/** Words the template says itself. Owner content never lives here. */
export const COPY = {
  open: "Open the invitation",
  and: "and",
  familiesHeading: "With the blessings of our families",
  countdownUntil: "until the",
  countdownLive: "The celebration has begun",
  countdownPast: "Thank you for celebrating with us",
  countdownUnits: { days: ["day", "days"], hours: ["hour", "hours"], minutes: ["minute", "minutes"], seconds: ["second", "seconds"] },
  storyHeading: "How we got here",
  eventsHeading: "The occasion",
  eventsHeadingMany: "The occasions",
  galleryHeading: "Moments",
  specDate: "Date",
  specTime: "Time",
  specVenue: "Venue",
  specDress: "Dress",
  specNote: "Note",
  rsvpHeading: "Will you join us?",
  rsvpDeadlinePrefix: "Kindly reply by",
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
    ATTENDING: "Your place is saved. We’ll see you at the ring ceremony.",
    MAYBE: "We hope you can make it. You can change your reply any time.",
    NOT_ATTENDING: "You’ll be missed. Thank you for letting us know.",
  },
  rsvpChange: "Change reply",
  contactsHeading: "Questions? Call us",
  call: "Call",
  whatsapp: "WhatsApp",
  closing: "We can’t wait to celebrate with you",
  closingSignoff: "With love",
  directions: "Directions",
  calendar: "Add to calendar",
  madeWith: "Made with WelcomeMe",
} as const;

/**
 * The ring moment, in ms from "Open the invitation" (see DESIGN.md). The
 * rings glide for `glide`; the glint fires as they link; the engraving cuts
 * one letter at a time (the step shrinks for long names so it never drags),
 * then the hallmark is punched and the caption settles.
 */
export const TIMING = {
  glide: 1500,
  glint: 1250,
  engraveStart: 1450,
  engraveStep: 48,
  /** The whole engraving never takes longer than this. */
  engraveMax: 1050,
  stampGap: 110,
  afterGap: 160,
  /** After the last beat the stage settles to "open" (nothing animating). */
  settlePad: 900,
} as const;

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
