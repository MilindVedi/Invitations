/**
 * Everything about the Diya template that is not the owner's content:
 * palettes, the words the template says itself, motion timing and the
 * courtyard's geometry. Owner content comes from InvitationContent (model.ts).
 *
 * All wording here stays festival-neutral — the owner's title says what the
 * occasion is; the template never assumes Diwali.
 */

export interface DiyaPalette {
  night: string;
  nightDeep: string;
  raised: string;
  text: string;
  textSoft: string;
  accent: string;
  flame: string;
  flameCore: string;
  ember: string;
  marigold: string;
  marigoldDeep: string;
  genda: string;
  leaf: string;
  leafDeep: string;
  clay: string;
  clayLit: string;
  clayDeep: string;
  /** Rangoli powders, its ground and the rice-flour line. */
  r1: string;
  r2: string;
  r3: string;
  r4: string;
  rGround: string;
  chalk: string;
  /** Primary button. */
  buttonBg: string;
  buttonInk: string;
  /** The hint under the first lamp sits in the shade, so it has its own colour. */
  hint: string;
  /** CSS background of the darkness laid over the scene before the lamps are lit. */
  shade: string;
  /** "r, g, b" of the lamplight that warms the page. */
  warm: string;
}

export const PALETTES: Record<string, DiyaPalette> = {
  amavasya: {
    night: "#15183D",
    nightDeep: "#0B0D29",
    raised: "#1F2350",
    text: "#F6EAD4",
    textSoft: "#C7C0DA",
    accent: "#E8B95A",
    flame: "#FF9E2C",
    flameCore: "#FFEBB0",
    ember: "#FF5A1F",
    marigold: "#F28A1A",
    marigoldDeep: "#B9530B",
    genda: "#F8C230",
    leaf: "#3F7A3B",
    leafDeep: "#234C27",
    clay: "#7A3E22",
    clayLit: "#D07A3E",
    clayDeep: "#3A1A0E",
    r1: "#F08A24",
    r2: "#D93A3A",
    r3: "#2F8F9D",
    r4: "#F4C542",
    rGround: "#1C1F4C",
    chalk: "#F3EBDD",
    buttonBg: "#FF9E2C",
    buttonInk: "#1A1030",
    hint: "#D9D1E8",
    shade: "rgba(4, 5, 22, 0.76)",
    warm: "255, 158, 44",
  },
  rangoli: {
    night: "#2A0E2E",
    nightDeep: "#1A0720",
    raised: "#3A1641",
    text: "#FCEBDD",
    textSoft: "#E4C5D5",
    accent: "#F4B942",
    flame: "#FFA233",
    flameCore: "#FFEDB0",
    ember: "#FF4F3A",
    marigold: "#F7A21B",
    marigoldDeep: "#C1600A",
    genda: "#FFD23F",
    leaf: "#3B7D45",
    leafDeep: "#22502C",
    clay: "#81402A",
    clayLit: "#D27A44",
    clayDeep: "#3F1A10",
    r1: "#E0307A",
    r2: "#F7A21B",
    r3: "#1FA59A",
    r4: "#FFD23F",
    rGround: "#34113A",
    chalk: "#FFF1E6",
    buttonBg: "#F4B942",
    buttonInk: "#2A0E2E",
    hint: "#EBD3E0",
    shade: "rgba(12, 2, 15, 0.76)",
    warm: "255, 150, 60",
  },
  ivory: {
    night: "#F6EEE1",
    nightDeep: "#EFE3CF",
    raised: "#ECDFCA",
    text: "#36211A",
    textSoft: "#6B4F42",
    accent: "#9C3A1E",
    flame: "#F39A1E",
    flameCore: "#FFE9A6",
    ember: "#E2531C",
    marigold: "#E9821A",
    marigoldDeep: "#B0540C",
    genda: "#F2B92B",
    leaf: "#4E7D3A",
    leafDeep: "#2F5524",
    clay: "#9A4E2C",
    clayLit: "#D8874E",
    clayDeep: "#5A2A16",
    r1: "#FFF8EC",
    r2: "#E9A23B",
    r3: "#2E4E86",
    r4: "#F2C640",
    rGround: "#A8442A",
    chalk: "#FFF8EC",
    buttonBg: "#9C3A1E",
    buttonInk: "#FFF6EA",
    hint: "#FFF4E2",
    shade: "linear-gradient(180deg, rgba(36, 42, 92, 0) 30%, rgba(36, 42, 92, 0.5) 56%, rgba(36, 42, 92, 0.72) 100%)",
    warm: "243, 154, 30",
  },
};

export const DEFAULT_PALETTE = "amavasya";

export function paletteFor(name: string | undefined): DiyaPalette {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

/** CSS custom properties for a palette, set on the template root. */
export function paletteVars(p: DiyaPalette): Record<string, string> {
  return {
    "--dy-night": p.night,
    "--dy-night-deep": p.nightDeep,
    "--dy-raised": p.raised,
    "--dy-text": p.text,
    "--dy-text-soft": p.textSoft,
    "--dy-accent": p.accent,
    "--dy-flame": p.flame,
    "--dy-flame-core": p.flameCore,
    "--dy-ember": p.ember,
    "--dy-marigold": p.marigold,
    "--dy-marigold-deep": p.marigoldDeep,
    "--dy-genda": p.genda,
    "--dy-leaf": p.leaf,
    "--dy-leaf-deep": p.leafDeep,
    "--dy-clay": p.clay,
    "--dy-clay-lit": p.clayLit,
    "--dy-clay-deep": p.clayDeep,
    "--dy-r1": p.r1,
    "--dy-r2": p.r2,
    "--dy-r3": p.r3,
    "--dy-r4": p.r4,
    "--dy-r-ground": p.rGround,
    "--dy-chalk": p.chalk,
    "--dy-btn-bg": p.buttonBg,
    "--dy-btn-ink": p.buttonInk,
    "--dy-hint": p.hint,
    "--dy-shade": p.shade,
    "--dy-warm": p.warm,
  };
}

/** Words the template says itself. Owner content never lives here. */
export const COPY = {
  hint: "Light the first lamp",
  openLabel: "Light the lamps and open the invitation",
  skipLabel: "Light every lamp now",
  inviteOne: "invites you to",
  inviteMany: "invite you to",
  invitedPlain: "You are invited to",
  hostsHeading: "Your hosts",
  messageSignoff: "With love,",
  countdownUnits: {
    days: ["day to go", "days to go"],
    hours: ["hour to go", "hours to go"],
    minutes: ["minute to go", "minutes to go"],
  },
  countdownAnd: "and",
  countdownUntil: "until",
  countdownLive: "The celebration has begun",
  countdownPast: "Thank you for celebrating with us",
  eventsHeading: "When and where",
  dressLabel: "Wear",
  timeTo: "to",
  countdownOn: "on",
  directions: "Directions",
  calendar: "Add to calendar",
  storyHeading: "Over the years",
  galleryHeading: "Glimpses",
  galleryLabel: "Photographs, swipe for more",
  rsvpHeading: "Will you come?",
  rsvpDeadline: "Please reply by",
  rsvpClosed: "Replies are closed now. We hope to see you there.",
  rsvpName: "Your name",
  rsvpPhone: "Phone (optional)",
  rsvpNote: "A note for the hosts (optional)",
  rsvpReplyLabel: "Your reply",
  rsvpGuests: "How many of you?",
  rsvpChoices: {
    ATTENDING: "Yes, we’ll be there",
    MAYBE: "Not sure yet",
    NOT_ATTENDING: "Sorry, we can’t make it",
  },
  rsvpSend: "Send reply",
  rsvpSending: "Sending…",
  rsvpThanks: "Thank you",
  rsvpThanksLine: {
    ATTENDING: "We’ll keep a lamp lit for you.",
    MAYBE: "We hope you can make it. You can change your reply any time.",
    NOT_ATTENDING: "You’ll be missed. Thank you for letting us know.",
  },
  rsvpChange: "Change my reply",
  rsvpFewer: "One fewer guest",
  rsvpMore: "One more guest",
  contactsHeading: "Questions? Call us",
  call: "Call",
  whatsapp: "WhatsApp",
  closing: "See you by the lamps",
  madeWith: "Made with WelcomeMe",
} as const;

/** Motion — one vocabulary for the whole template (see DESIGN.md). */
export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;

export const TIMING = {
  /** After the tap, before the spark leaves the first lamp. */
  firstHoldMs: 380,
  /** The spark's hop from one lamp to the next. */
  hopMs: 250,
  /** A beat after each lamp catches. */
  catchMs: 30,
  /** After the last lamp, before the page unlocks. */
  settleMs: 400,
  /** Reduced motion: everything lights together. */
  reducedMs: 450,
} as const;

/**
 * The courtyard, in the floor SVG's own units (viewBox 0 0 400 320): a rangoli
 * disc squashed into perspective, and nine diyas on a larger concentric ring,
 * starting nearest the guest and running round the back. The ring stays open
 * on the left, toward the text.
 */
export const FLOOR = {
  width: 400,
  height: 320,
  cx: 202,
  cy: 196,
  /** Perspective: how much a circle on the floor is squashed vertically. */
  squash: 0.42,
  rangoliRadius: 122,
  ringRadius: 172,
  /** Degrees on screen (0 = right, 90 = nearest the guest). */
  angles: [104, 74, 44, 14, -16, -46, -76, -106, -136],
} as const;
