/**
 * Everything about the Phulkari template that is not the owner's content:
 * palettes (and which silk fills which ring of the bagh), the words the
 * template says itself, and motion timing. The owner's content comes from
 * InvitationContent through model.ts.
 *
 * To make a variant: add a palette here and select it with
 * `content.theme.palette`.
 */

/** The silks an embroiderer has in her basket. */
export type Thread = "gold" | "saffron" | "magenta" | "green" | "white";

/**
 * A bagh diamond, from the centre out (Manhattan distance on the stitch grid):
 * core = 0–1, gap = 2, inner = 3–4, outer = 5–7, lattice line = 8. Bodies are
 * wide on purpose — long floats are what make a bagh read as solid silk.
 */
export interface DiamondRings {
  core: Thread;
  inner: Thread;
  outer: Thread;
}

export interface PhulkariPalette {
  cloth: string;
  clothDeep: string;
  clothLit: string;
  ink: string;
  inkSoft: string;
  gold: string;
  saffron: string;
  magenta: string;
  green: string;
  white: string;
  /** The two diamonds of the lattice alternate like a chequerboard. */
  motif: { a: DiamondRings; b: DiamondRings };
  /** The one odd thread stitched into a single core, against nazar. */
  nazar: Thread;
  /** Accent thread for event patches, cycled in order. */
  accents: Thread[];
}

export const PALETTES: Record<string, PhulkariPalette> = {
  bagh: {
    cloth: "#8E2C1B",
    clothDeep: "#6A1E11",
    clothLit: "#A83C26",
    ink: "#FCEBD2",
    inkSoft: "#EFCBA5",
    gold: "#F2B33D",
    saffron: "#EE7F22",
    magenta: "#D9367C",
    green: "#82B83B",
    white: "#FFF4E2",
    motif: {
      a: { core: "magenta", inner: "saffron", outer: "gold" },
      b: { core: "green", inner: "gold", outer: "gold" },
    },
    nazar: "white",
    accents: ["gold", "magenta", "green"],
  },
  rani: {
    cloth: "#87144E",
    clothDeep: "#640C39",
    clothLit: "#A2265F",
    ink: "#FFEEDF",
    inkSoft: "#F5C9DA",
    gold: "#F4B942",
    saffron: "#F28A2E",
    magenta: "#E2438A",
    green: "#8CC63F",
    white: "#FFF5E8",
    motif: {
      a: { core: "green", inner: "saffron", outer: "gold" },
      b: { core: "saffron", inner: "gold", outer: "gold" },
    },
    nazar: "white",
    accents: ["gold", "green", "saffron"],
  },
  raat: {
    cloth: "#1E2757",
    clothDeep: "#141A3D",
    clothLit: "#2C3772",
    ink: "#F8EEDC",
    inkSoft: "#CFC7DE",
    gold: "#F0B43C",
    saffron: "#EF8A2B",
    magenta: "#E04C8C",
    green: "#86C046",
    white: "#FFF6EA",
    motif: {
      a: { core: "gold", inner: "gold", outer: "magenta" },
      b: { core: "gold", inner: "gold", outer: "green" },
    },
    nazar: "saffron",
    accents: ["gold", "magenta", "green"],
  },
};

export const DEFAULT_PALETTE = "bagh";

export function paletteFor(name: string | undefined): PhulkariPalette {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

/** CSS custom properties for a palette, set on the template root. */
export function paletteVars(p: PhulkariPalette): Record<string, string> {
  return {
    "--pk-cloth": p.cloth,
    "--pk-cloth-deep": p.clothDeep,
    "--pk-cloth-lit": p.clothLit,
    "--pk-ink": p.ink,
    "--pk-ink-soft": p.inkSoft,
    "--pk-gold": p.gold,
    "--pk-saffron": p.saffron,
    "--pk-magenta": p.magenta,
    "--pk-green": p.green,
    "--pk-white": p.white,
  };
}

/** Words the template says itself. Owner content never lives here. */
export const COPY = {
  and: "and",
  familiesHeading: "With the blessings of our families",
  countdownUntil: "until the",
  countdownLive: "The celebrations have begun",
  countdownPast: "Thank you for celebrating with us",
  countdownUnits: { days: ["day", "days"], hours: ["hour", "hours"], minutes: ["minute", "minutes"], seconds: ["second", "seconds"] },
  storyHeading: "How it began",
  eventsHeading: "Programme",
  galleryHeading: "Glimpses",
  rsvpHeading: "Will you be there?",
  rsvpDeadlinePrefix: "Please reply by",
  rsvpClosed: "Replies are closed now. We hope to see you there.",
  rsvpName: "Your name",
  rsvpChoiceLegend: "Your reply",
  rsvpChoices: {
    ATTENDING: "Count us in",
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
  /** "Thank you" in Gurmukhi, embroidered like the names. */
  rsvpThanksPa: "ਧੰਨਵਾਦ",
  rsvpThanks: "Thank you",
  rsvpThanksLine: {
    ATTENDING: "Your place is saved. Come ready to dance.",
    MAYBE: "We hope you can make it. You can change your reply any time.",
    NOT_ATTENDING: "You’ll be missed. Thank you for letting us know.",
  },
  rsvpChange: "Change reply",
  contactsHeading: "Questions? Call us",
  call: "Call",
  whatsapp: "WhatsApp",
  /** "Jee aayan nu" — the Punjabi welcome. */
  closingPa: "ਜੀ ਆਇਆਂ ਨੂੰ",
  closing: "We can’t wait to welcome you",
  closingSignoff: "With love",
  directions: "Directions",
  calendar: "Add to calendar",
  dressCode: "Dress",
  madeWith: "Made with WelcomeMe",
} as const;

/**
 * Motion — one vocabulary for the whole template (see DESIGN.md). Times in ms.
 * The stitching's per-row and per-stitch steps live in phulkari.css so the
 * desktop panel can run faster rows with a media query.
 */
export const TIMING = {
  invocation: 120,
  /** Hashiya border runs once the field is mostly stitched. */
  hashiya: 1700,
  firstName: 1900,
  star: 2350,
  secondName: 2450,
  /** The three dhol beats: subtitle, date, place. */
  beats: [3250, 3500, 3750],
} as const;

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;
