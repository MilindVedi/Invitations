/**
 * Everything about the Varmala template that is not the owner's content:
 * palettes, the flowers each garland is strung from, the words the template
 * says itself, and the timing of the exchange. The owner's content comes from
 * InvitationContent through model.ts.
 *
 * To make a variant: add a palette here (and to meta.ts) and select it with
 * `content.theme.palette`.
 */

/**
 * One letter per flower, strung in order and repeated round the loop:
 * m marigold (genda), r rose (gulab), b rajnigandha buds, l a leaf.
 */
export type Stringing = string;

export interface VarmalaPalette {
  /** The page. */
  ground: string;
  /** A shade off the ground — the countdown band, form fields. */
  groundDeep: string;
  ink: string;
  inkSoft: string;
  /** Small coloured text (dates, times, headings' lead lines) — passes 4.5:1 on ground. */
  accent: string;
  /** Hairlines and the garland thread. */
  rule: string;
  marigold: [deep: string, mid: string, lit: string];
  rose: [deep: string, mid: string, lit: string];
  /** Rajnigandha: petal, petal edge (so white buds still read on a pale ground), green tip. */
  bud: [body: string, edge: string, tip: string];
  leaf: [body: string, rib: string];
  /** The bead at the end of each tassel string: gold or silver. */
  bead: string;
  /** What each name wears: [first name's garland, second name's garland]. */
  garlands: [Stringing, Stringing];
}

export const PALETTES: Record<string, VarmalaPalette> = {
  /** Golden jubilee: rajnigandha and yellow genda on sindoor red. */
  suvarna: {
    ground: "#6B1322",
    groundDeep: "#5A0E1B",
    ink: "#FBF0DC",
    inkSoft: "#E9CDB4",
    accent: "#EBC46C",
    rule: "rgb(235 196 108 / 0.42)",
    marigold: ["#C9800F", "#EFAE2A", "#FFD45E"],
    rose: ["#8A0F26", "#B8233D", "#E0566C"],
    bud: ["#FFF9EC", "#D9C6A6", "#7C9A3E"],
    leaf: ["#4F7D2E", "#8DB55A"],
    bead: "#EBC46C",
    garlands: ["bbbbbbrbbbbbbl", "mmmmmmrmmmmmml"],
  },
  /** Marigold and red rose on deep leaf green: the everyday festive one. */
  genda: {
    ground: "#163A2D",
    groundDeep: "#112F25",
    ink: "#F7EFDD",
    inkSoft: "#C8D4C3",
    accent: "#F2B648",
    rule: "rgb(242 182 72 / 0.38)",
    marigold: ["#C4510F", "#EE7A1F", "#FFAE3D"],
    rose: ["#8E0C2C", "#C4213F", "#EE6378"],
    bud: ["#FFF9EC", "#D7CDB5", "#7FA342"],
    leaf: ["#5E9A3A", "#A6CF6A"],
    bead: "#F2B648",
    garlands: ["mmmmmmrmmmmmml", "rrrrrbrrrrrbl"],
  },
  /** Silver jubilee: pink and deep rose with white buds on a pale silver ground. */
  chandi: {
    ground: "#ECEAEF",
    groundDeep: "#DFDCE5",
    ink: "#2B2135",
    inkSoft: "#5B5166",
    accent: "#8A2347",
    rule: "rgb(120 114 132 / 0.45)",
    marigold: ["#C77A1B", "#E9A33C", "#F7CC72"],
    rose: ["#A01F45", "#D3496E", "#F28CA6"],
    bud: ["#FFFFFF", "#B5ADC0", "#6E9142"],
    leaf: ["#557F3C", "#8FB666"],
    bead: "#9A9CA6",
    garlands: ["rrrrrbrrrrrbl", "bbbbbrbbbbbrl"],
  },
};

export const DEFAULT_PALETTE = "suvarna";

export function paletteFor(name: string | undefined): VarmalaPalette {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

/** CSS custom properties for a palette, set on the template root. */
export function paletteVars(p: VarmalaPalette): Record<string, string> {
  return {
    "--vm-ground": p.ground,
    "--vm-ground-deep": p.groundDeep,
    "--vm-ink": p.ink,
    "--vm-ink-soft": p.inkSoft,
    "--vm-accent": p.accent,
    "--vm-rule": p.rule,
    "--vm-mari-d": p.marigold[0],
    "--vm-mari-m": p.marigold[1],
    "--vm-mari-l": p.marigold[2],
    "--vm-rose-d": p.rose[0],
    "--vm-rose-m": p.rose[1],
    "--vm-rose-l": p.rose[2],
    "--vm-bud": p.bud[0],
    "--vm-bud-edge": p.bud[1],
    "--vm-bud-tip": p.bud[2],
    "--vm-leaf": p.leaf[0],
    "--vm-leaf-rib": p.leaf[1],
    "--vm-bead": p.bead,
  };
}

/** Jubilee names by years married; any other figure reads "40 years of". */
export const JUBILEES: Record<string, string> = {
  "25": "The silver jubilee of",
  "40": "The ruby jubilee of",
  "50": "The golden jubilee of",
  "60": "The diamond jubilee of",
  "75": "The platinum jubilee of",
};

/** Words the template says itself. Owner content never lives here. */
export const COPY = {
  and: "and",
  yearsOf: (n: string) => `${n} years of`,
  open: "Exchange the garlands",
  hostsHeading: "Hosted with love by",
  countdownUntil: "until the",
  countdownLive: "The celebration has begun",
  countdownPast: "Thank you for celebrating with us",
  countdownUnits: { days: ["day", "days"], hours: ["hour", "hours"], minutes: ["minute", "minutes"], seconds: ["second", "seconds"] },
  eventsHeading: "The day’s programme",
  storyHeading: "The years so far",
  galleryHeading: "Then and now",
  rsvpHeading: "Will you be there?",
  rsvpDeadlinePrefix: "Please reply by",
  rsvpClosed: "Replies are closed now. We hope to see you there.",
  rsvpName: "Your name",
  rsvpChoiceLegend: "Your reply",
  rsvpChoices: {
    ATTENDING: "Yes, we’ll be there",
    MAYBE: "Not sure yet",
    NOT_ATTENDING: "Sorry, we can’t come",
  },
  rsvpGuests: "How many of you are coming?",
  rsvpFewer: "One fewer guest",
  rsvpMore: "One more guest",
  rsvpPhone: "Phone (optional)",
  rsvpNote: "A blessing or a note for the couple (optional)",
  rsvpSend: "Send reply",
  rsvpSending: "Sending…",
  rsvpThanks: "Thank you",
  rsvpThanksLine: {
    ATTENDING: "Your place is kept. See you on the day.",
    MAYBE: "We hope you can make it. You can change your reply any time.",
    NOT_ATTENDING: "You’ll be missed. Thank you for letting us know.",
  },
  rsvpChange: "Change reply",
  contactsHeading: "For anything, call",
  call: "Call",
  whatsapp: "WhatsApp",
  closing: "Come and bless them once more",
  closingSignoff: "With love",
  directions: "Directions",
  calendar: "Add to calendar",
  dressCode: "Dress",
  madeWith: "Made with WelcomeMe",
} as const;

/**
 * The exchange. Springs, not durations: springs.ts turns each into a CSS
 * linear() curve, so the garlands move on the compositor with real spring
 * physics and the closed state renders on the server with no JavaScript.
 */
export const SPRING = {
  /** Across the stage: just under critical, it arrives with a 1% overshoot. */
  travel: { stiffness: 22, damping: 8.2, mass: 1 },
  /** The pendulum swing about the nape. Low damping: it swings past rest a couple of times and settles. */
  swing: { stiffness: 30, damping: 3.1, mass: 1 },
} as const;

export const TIMING = {
  /** The second garland leaves this long after the first, so they cross rather than collide (ms). */
  stagger: 260,
  /** When the exchange counts as done and the button area settles (ms). */
  settle: 4200,
} as const;

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
