/**
 * Everything about the Gramophone template that is not the owner's content:
 * the three sleeve printings (palettes), the words the template says itself
 * and the timing of the one moment that moves. The owner's content comes from
 * InvitationContent through model.ts.
 *
 * To make a variant: add a printing here and select it with
 * `content.theme.palette`.
 */

export interface GramophonePalette {
  /** The page: the printed card of the sleeve's back. */
  paper: string;
  /** Bands on the page and the turntable plinth. */
  paperDeep: string;
  /** Body text and lines. */
  ink: string;
  /** Secondary text — still ≥ 4.5:1 on paper. */
  inkSoft: string;
  /** Headings, dates, small coloured text — ≥ 4.5:1 on paper. */
  accent: string;
  /** The two spot inks of the sleeve stripes. Shapes only, never small text. */
  spot: string;
  spot2: string;
  /** The front of the sleeve. */
  sleeve: string;
  sleeveInk: string;
  /** The song-request slip. */
  slip: string;
  slipInk: string;
  slipAccent: string;
  /** The record's centre label. */
  label: string;
  labelInk: string;
  /** The plinth's wood/lacquer and its edge. */
  plinth: string;
  plinthEdge: string;
  /** Three stripe inks on the page (heading rules) and on the sleeve front. */
  pageStripes: [string, string, string];
  sleeveStripes: [string, string, string];
}

export const PALETTES: Record<string, GramophonePalette> = {
  lal: {
    paper: "#9B1D18",
    paperDeep: "#7E1512",
    ink: "#F7E8C9",
    inkSoft: "#EBC9A4",
    accent: "#F5C451",
    spot: "#F0B53D",
    spot2: "#E8742A",
    sleeve: "#F4E3BF",
    sleeveInk: "#9B1D18",
    slip: "#FBF3E2",
    slipInk: "#3A1310",
    slipAccent: "#9B1D18",
    label: "#F0B53D",
    labelInk: "#7A1411",
    plinth: "#5A2A17",
    plinthEdge: "#3B1A0D",
    pageStripes: ["#F0B53D", "#E8742A", "#F7E8C9"],
    sleeveStripes: ["#9B1D18", "#E8742A", "#F0B53D"],
  },
  geet: {
    paper: "#E2A93B",
    paperDeep: "#D29A2C",
    ink: "#0E3533",
    inkSoft: "#173F3C",
    accent: "#6E220C",
    spot: "#13615C",
    spot2: "#C4521E",
    sleeve: "#13615C",
    sleeveInk: "#F4E3BF",
    slip: "#F6EBD2",
    slipInk: "#0E3533",
    slipAccent: "#6E220C",
    label: "#13615C",
    labelInk: "#F3D58C",
    plinth: "#6B3F1D",
    plinthEdge: "#46280F",
    pageStripes: ["#13615C", "#C4521E", "#0E3533"],
    sleeveStripes: ["#E2A93B", "#C4521E", "#F4E3BF"],
  },
  ivory: {
    paper: "#EEE8DA",
    paperDeep: "#E2DAC6",
    ink: "#161414",
    inkSoft: "#45403A",
    accent: "#2140A0",
    spot: "#2140A0",
    spot2: "#D9452B",
    sleeve: "#161414",
    sleeveInk: "#EEE8DA",
    slip: "#FBF8F0",
    slipInk: "#161414",
    slipAccent: "#2140A0",
    label: "#2140A0",
    labelInk: "#F2EEE3",
    plinth: "#2A2624",
    plinthEdge: "#151312",
    pageStripes: ["#2140A0", "#D9452B", "#161414"],
    sleeveStripes: ["#2140A0", "#D9452B", "#EEE8DA"],
  },
};

export const DEFAULT_PALETTE = "lal";

export function paletteFor(name: string | undefined): GramophonePalette {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

/** CSS custom properties for a palette, set on the template root. */
export function paletteVars(p: GramophonePalette): Record<string, string> {
  return {
    "--gm-paper": p.paper,
    "--gm-paper-deep": p.paperDeep,
    "--gm-ink": p.ink,
    "--gm-ink-soft": p.inkSoft,
    "--gm-accent": p.accent,
    "--gm-spot": p.spot,
    "--gm-spot2": p.spot2,
    "--gm-sleeve": p.sleeve,
    "--gm-sleeve-ink": p.sleeveInk,
    "--gm-slip": p.slip,
    "--gm-slip-ink": p.slipInk,
    "--gm-slip-accent": p.slipAccent,
    "--gm-label": p.label,
    "--gm-label-ink": p.labelInk,
    "--gm-plinth": p.plinth,
    "--gm-plinth-edge": p.plinthEdge,
    "--gm-stripe-1": p.pageStripes[0],
    "--gm-stripe-2": p.pageStripes[1],
    "--gm-stripe-3": p.pageStripes[2],
    "--gm-sleeve-1": p.sleeveStripes[0],
    "--gm-sleeve-2": p.sleeveStripes[1],
    "--gm-sleeve-3": p.sleeveStripes[2],
  };
}

/** Words the template says itself. Owner content never lives here. */
export const COPY = {
  and: "and",
  openLabel: "Put the record on",
  needleUp: "Lift the needle",
  needleDown: "Play it again",
  labelSide: "Side A",
  labelSpeed: "33⅓ RPM",
  labelCatalogue: "WM 2524",
  sleeveCorner: "Long playing",
  sleeveYears: (n: string) => `${n} years`,
  familiesHeading: "Presented with love by",
  countdownUntil: "The needle drops in",
  countdownLive: "Now playing",
  countdownPast: "Thank you for celebrating with us",
  countdownUnits: { days: ["day", "days"], hours: ["hour", "hours"], minutes: ["min", "min"], seconds: ["sec", "sec"] },
  storyHeading: "The track list",
  sideA: "Side A",
  sideB: "Side B",
  eventsHeading: "Liner notes",
  eventsSub: "When and where",
  galleryHeading: "Inside the sleeve",
  rsvpHeading: "Your farmaish",
  rsvpSub: "A request slip: tell us if you’ll be there, and which song we should play.",
  rsvpSlip: "Request slip",
  rsvpDeadlinePrefix: "Please send it by",
  rsvpClosed: "Requests are closed now. We hope to see you on the floor.",
  rsvpName: "Request from",
  rsvpChoiceLegend: "Will you be there?",
  rsvpChoices: {
    ATTENDING: "Yes, count us in",
    MAYBE: "Not sure yet",
    NOT_ATTENDING: "Sorry, can’t make it",
  },
  rsvpGuests: "How many of you?",
  rsvpFewer: "One fewer guest",
  rsvpMore: "One more guest",
  rsvpPhone: "Phone (optional)",
  rsvpNote: "A song to play, or a note for the couple (optional)",
  rsvpSend: "Send reply",
  rsvpSending: "Sending…",
  rsvpThanksHi: "Shukriya!",
  rsvpThanks: "Reply received",
  rsvpThanksLine: {
    ATTENDING: "Your place is saved, and your song is on the list.",
    MAYBE: "We hope you can make it. You can change your reply any time.",
    NOT_ATTENDING: "You’ll be missed. Thank you for letting us know.",
  },
  rsvpChange: "Change reply",
  contactsHeading: "Questions? Call us",
  call: "Call",
  whatsapp: "WhatsApp",
  closing: "Come for dinner, stay for the old songs.",
  closingSignoff: "With love",
  sleeveBack: "Long playing record. Pressed with love in India.",
  directions: "Directions",
  calendar: "Add to calendar",
  dressCode: "Dress",
  madeWith: "Made with WelcomeMe",
} as const;

/**
 * The record going on, in ms from the tap (gramophone.css reads the same
 * numbers as custom properties, set from here on the root).
 */
export const TIMING = {
  /** Sleeve pulled away, record carried onto the platter. */
  slide: 1000,
  /** The record settles on the spindle. */
  settleAt: 950,
  /** The tonearm swings over… */
  armAt: 1250,
  armSwing: 900,
  /** …and drops. */
  dropAt: 2150,
  /** The platter spins up (one quadratic turn into 33⅓ rpm). */
  spinAt: 2350,
  /** Names and date fade in under the turntable. */
  beats: [2500, 2750, 2950],
} as const;

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
