/**
 * Everything about the Akashvani template that is not the owner's content:
 * palettes (page and cabinet), the dial's printed stations, the words the
 * template says itself and the switch-on timing. Owner content comes from
 * InvitationContent through model.ts.
 *
 * Wording stays occasion-neutral: a retirement, a reunion, a puja, a naming
 * ceremony or a party all read right. The owner's title says what it is.
 */

export interface RadioPalette {
  /** The room: page background, a raised band, text and its quieter tone. */
  page: string;
  raised: string;
  text: string;
  textSoft: string;
  /** Small coloured text and rules on the page — readable on `page` and `raised`. */
  accent: string;
  /** The cabinet: body, its shadowed edge, its lit edge. */
  wood: string;
  woodDeep: string;
  woodLit: string;
  /** Wood grain over the cabinet ("transparent" for bakelite and plastic). */
  grain: string;
  /** Lower band of a two-tone set (same as wood for a single-tone cabinet). */
  band: string;
  bandDeep: string;
  /** Speaker cloth and the fretwork laid over it. */
  cloth: string;
  clothDeep: string;
  fret: string;
  /** The dial glass when lit, its printing, the needle. */
  dial: string;
  dialInk: string;
  needle: string;
  /** "r, g, b" of the dial lamp — the warm glow is this colour at varying opacity. */
  lamp: string;
  /** The magic-eye tuning indicator. */
  eye: string;
  eyeDeep: string;
  knob: string;
  knobLit: string;
  /** The nameplate on the grille. */
  brass: string;
  brassInk: string;
  buttonBg: string;
  buttonInk: string;
}

export const PALETTES: Record<string, RadioPalette> = {
  teak: {
    page: "#E9DAB6",
    raised: "#E0CDA2",
    text: "#2E1C0E",
    textSoft: "#563C26",
    accent: "#8A1D15",
    wood: "#6B3A1C",
    woodDeep: "#3B1E0C",
    woodLit: "#94582C",
    grain: "rgba(28, 10, 0, 0.16)",
    band: "#6B3A1C",
    bandDeep: "#3B1E0C",
    cloth: "#C7A468",
    clothDeep: "#8B6A36",
    fret: "#5A2F15",
    dial: "#F6E8C0",
    dialInk: "#3A2414",
    needle: "#B3261E",
    lamp: "255, 190, 96",
    eye: "#7BE08A",
    eyeDeep: "#16351B",
    knob: "#2A170C",
    knobLit: "#6A4426",
    brass: "#D2A54E",
    brassInk: "#3A2410",
    buttonBg: "#5A3219",
    buttonInk: "#F6E8C8",
  },
  bakelite: {
    page: "#3A1013",
    raised: "#4B181C",
    text: "#F6E8D2",
    textSoft: "#DDC3B0",
    accent: "#EDB04A",
    wood: "#74222A",
    woodDeep: "#3E0E12",
    woodLit: "#A0404A",
    grain: "rgba(0, 0, 0, 0.04)",
    band: "#74222A",
    bandDeep: "#3E0E12",
    cloth: "#D8C29C",
    clothDeep: "#9A815C",
    fret: "#EADBBF",
    dial: "#F4E2B8",
    dialInk: "#3B1A12",
    needle: "#B0221C",
    lamp: "255, 178, 80",
    eye: "#86E694",
    eyeDeep: "#183A1E",
    knob: "#EADCC2",
    knobLit: "#FFF6E6",
    brass: "#D9AA4E",
    brassInk: "#3A1A0E",
    buttonBg: "#EDB04A",
    buttonInk: "#3A1013",
  },
  transistor: {
    page: "#DCE9E2",
    raised: "#CADDD3",
    text: "#132A27",
    textSoft: "#34514B",
    accent: "#9A2A1B",
    wood: "#2F6E68",
    woodDeep: "#18403C",
    woodLit: "#4A928A",
    grain: "transparent",
    band: "#F1EADA",
    bandDeep: "#C9BFA8",
    cloth: "#E9DFC6",
    clothDeep: "#B4A684",
    fret: "#CBD2D1",
    dial: "#FBF3DB",
    dialInk: "#1E2F2C",
    needle: "#C7402E",
    lamp: "255, 196, 110",
    eye: "#7EE29A",
    eyeDeep: "#143522",
    knob: "#F3ECDD",
    knobLit: "#FFFFFF",
    brass: "#D3D9D8",
    brassInk: "#1E2F2C",
    buttonBg: "#2F6E68",
    buttonInk: "#F6F1E6",
  },
};

export const DEFAULT_PALETTE = "teak";

export function paletteFor(name: string | undefined): RadioPalette {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

/** CSS custom properties for a palette, set on the template root. */
export function paletteVars(p: RadioPalette): Record<string, string> {
  return {
    "--rd-page": p.page,
    "--rd-raised": p.raised,
    "--rd-text": p.text,
    "--rd-text-soft": p.textSoft,
    "--rd-accent": p.accent,
    "--rd-wood": p.wood,
    "--rd-wood-deep": p.woodDeep,
    "--rd-wood-lit": p.woodLit,
    "--rd-grain": p.grain,
    "--rd-band": p.band,
    "--rd-band-deep": p.bandDeep,
    "--rd-cloth": p.cloth,
    "--rd-cloth-deep": p.clothDeep,
    "--rd-fret": p.fret,
    "--rd-dial": p.dial,
    "--rd-dial-ink": p.dialInk,
    "--rd-needle": p.needle,
    "--rd-lamp": p.lamp,
    "--rd-eye": p.eye,
    "--rd-eye-deep": p.eyeDeep,
    "--rd-knob": p.knob,
    "--rd-knob-lit": p.knobLit,
    "--rd-brass": p.brass,
    "--rd-brass-ink": p.brassInk,
    "--rd-btn-bg": p.buttonBg,
    "--rd-btn-ink": p.buttonInk,
  };
}

/**
 * What is printed on the dial glass, as on a 1950s set: Indian stations on the
 * top row, the short-wave world below. The owner's own station is printed at
 * the needle's resting place (model.ts); top-row names nearby make room for it.
 */
export const DIAL = {
  top: ["Bombay", "Delhi", "Madras", "Calcutta", "Lucknow", "Nagpur", "Jaipur"],
  bottom: ["Ceylon", "Kabul", "Cairo", "London", "Tokyo", "Moscow", "Paris"],
  /** Printed wavelengths along the scale. */
  scale: ["550", "600", "700", "800", "1000", "1200", "1500"],
  /** The needle settles somewhere in this stretch, chosen per site. */
  restMin: 0.58,
  restMax: 0.72,
  /** Top-row names this close to the owner's station are left off. */
  clearance: 0.2,
} as const;

/** Words the template says itself. Owner content never lives here. */
export const COPY = {
  hint: "Switch on the radio",
  openLabel: "Switch on the radio and open the invitation",
  skipLabel: "Show the announcement now",
  /** The heading of the hero, once the radio comes on. */
  kicker: "An important announcement",
  inviteOne: "invites you to",
  inviteMany: "invite you to",
  invitedPlain: "You are invited to",
  /** Printed at the needle's resting place when the event's own name is too long for the dial. */
  stationFallback: "Our station",
  hostsHeading: "Your hosts",
  messageSignoff: "With love,",
  countdownUntil: "On air in",
  countdownUnits: {
    days: ["day", "days"],
    hours: ["hour", "hours"],
    minutes: ["minute", "minutes"],
    seconds: ["second", "seconds"],
  },
  countdownLive: "We are on air now",
  countdownPast: "Thank you for tuning in",
  eventsHeading: "The programme",
  dressLabel: "Wear",
  timeTo: "to",
  directions: "Directions",
  calendar: "Add to calendar",
  storyHeading: "From the archives",
  galleryHeading: "Snapshots",
  rsvpHeading: "Will you come?",
  rsvpDeadline: "Please reply by",
  rsvpClosed: "Replies are closed now. We hope to see you there.",
  rsvpName: "Your name",
  rsvpPhone: "Phone (optional)",
  rsvpNote: "A note for the hosts (optional)",
  rsvpReplyLabel: "Your reply",
  rsvpGuests: "How many of you?",
  rsvpChoices: {
    ATTENDING: "Yes, I’ll be there",
    MAYBE: "Not sure yet",
    NOT_ATTENDING: "Sorry, can’t make it",
  },
  rsvpSend: "Send reply",
  rsvpSending: "Sending…",
  rsvpThanks: "Message received",
  rsvpThanksLine: {
    ATTENDING: "Thank you. We’ll keep a chair for you.",
    MAYBE: "Thank you. We hope you can make it; you can change your reply any time.",
    NOT_ATTENDING: "Thank you for letting us know. You’ll be missed.",
  },
  rsvpChange: "Change my reply",
  rsvpFewer: "One fewer guest",
  rsvpMore: "One more guest",
  contactsHeading: "Questions? Call us",
  call: "Call",
  whatsapp: "WhatsApp",
  closing: "Stay tuned",
  closingLine: "We’ll see you there.",
  madeWith: "Made with WelcomeMe",
} as const;

/** Motion — one vocabulary for the whole template (see DESIGN.md). Times in ms. */
export const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export const TIMING = {
  /** The needle leaves once the lamp is half-warm (the warm-up itself is CSS, radio.css: 1400 ms). */
  sweepDelayMs: 650,
  /** Sweep right past the stations, back, overshoot, settle. */
  sweepMs: 2500,
  /** After the needle settles, the announcement lines come in this far apart (CSS reads --i). */
  lineStepMs: 150,
  /** After the needle settles, the page below unlocks. */
  settleMs: 900,
  /** Reduced motion: lamp and lines fade together, no sweep. */
  reducedMs: 500,
} as const;
