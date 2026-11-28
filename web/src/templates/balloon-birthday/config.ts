/**
 * Everything about Balloon Pop that is not the owner's content: palettes, the
 * words the template says itself, and motion timing. Owner content comes from
 * InvitationContent through model.ts.
 */

export interface BalloonPalette {
  sky: string;
  skyDeep: string;
  paper: string;
  ink: string;
  inkSoft: string;
  /** The loudest paper: the age, the big balloon, the bow. */
  c1: string;
  c1Deep: string;
  /** Large display text on c1 (3:1 at display sizes). */
  onC1: string;
  c2: string;
  c2Deep: string;
  c3: string;
  c3Deep: string;
  tint1: string;
  tint2: string;
  tint3: string;
  sun: string;
  /** Hills: far and near layers (the front layer is always paper). */
  hillFar: string;
  hillNear: string;
  /** Filled buttons — chosen for ≥ 5:1 with ink. */
  btn: string;
  btnEdge: string;
  /** The candy layer under display letters (the "stacked paper letters" offset). */
  letter: string;
}

export const PALETTES: Record<string, BalloonPalette> = {
  sunshine: {
    sky: "#CDE9FA",
    skyDeep: "#A9D8F5",
    paper: "#FFFDF7",
    ink: "#1D3557",
    inkSoft: "#456080",
    c1: "#F4583A",
    c1Deep: "#C93C21",
    onC1: "#FFFDF7",
    c2: "#FFC93C",
    c2Deep: "#E3A414",
    c3: "#4DA6E3",
    c3Deep: "#2C7DB9",
    tint1: "#FFDCD2",
    tint2: "#FFEDB8",
    tint3: "#DDEFFC",
    sun: "#FFC93C",
    hillFar: "#4DA6E3",
    hillNear: "#FFC93C",
    btn: "#FFC93C",
    btnEdge: "#D99A0E",
    letter: "#FFC93C",
  },
  bubblegum: {
    sky: "#FFE0EC",
    skyDeep: "#FFC7DC",
    paper: "#FFFBFD",
    ink: "#4B1D4F",
    inkSoft: "#7B4A7F",
    c1: "#FF77AC",
    c1Deep: "#D94E86",
    onC1: "#4B1D4F",
    c2: "#5CCFAE",
    c2Deep: "#2FA382",
    c3: "#B49AF0",
    c3Deep: "#8A6AD8",
    tint1: "#FFD6E6",
    tint2: "#D3F4EA",
    tint3: "#E9E0FC",
    sun: "#5CCFAE",
    hillFar: "#B49AF0",
    hillNear: "#5CCFAE",
    btn: "#FF77AC",
    btnEdge: "#D94E86",
    letter: "#FF77AC",
  },
  jungle: {
    sky: "#D6EEDB",
    skyDeep: "#B4DFC0",
    paper: "#FFFBF2",
    ink: "#173B27",
    inkSoft: "#476553",
    c1: "#FF8C38",
    c1Deep: "#D66816",
    onC1: "#173B27",
    c2: "#45A865",
    c2Deep: "#2C8049",
    c3: "#F0CD8C",
    c3Deep: "#D2A85C",
    tint1: "#FFE2CB",
    tint2: "#D7EFDD",
    tint3: "#FAEBCF",
    sun: "#FF8C38",
    hillFar: "#2C8049",
    hillNear: "#45A865",
    btn: "#FF8C38",
    btnEdge: "#D66816",
    letter: "#FF8C38",
  },
};

export const DEFAULT_PALETTE = "sunshine";

export function paletteFor(name: string | undefined): BalloonPalette {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

const kebab = (key: string) => key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);

/** CSS custom properties for a palette, set on the template root: --bp-sky, --bp-c1-deep… */
export function paletteVars(palette: BalloonPalette): Record<string, string> {
  return Object.fromEntries(Object.entries(palette).map(([key, value]) => [`--bp-${kebab(key)}`, value]));
}

/** Words the template says itself. Owner content never lives here. */
export const COPY = {
  gateLead: "You’re invited to celebrate",
  gateLeadTitle: "You’re invited!",
  gateHint: "Pop the balloons!",
  gateHintBig: "Now pop the big one!",
  gateHintOnly: "Pop the balloon to open your invitation",
  gateSkip: "Skip to the invitation",
  popLabel: {
    date: "Pop a balloon to see the date",
    time: "Pop a balloon to see the time",
    place: "Pop a balloon to see the place",
    dress: "Pop a balloon to see what to wear",
    hosts: "Pop a balloon to see who is hosting",
  },
  popBig: "Pop the big balloon to open the invitation",
  tagTime: "Starts at",
  tagPlace: "At",
  tagDress: "Dress up as",
  tagHosts: "Hosted by",
  turningOne: "is turning",
  turningMany: "are turning",
  hostedBy: "Hosted by",
  countdownHeading: "The party starts in",
  countdownUnits: { days: ["day", "days"], hours: ["hour", "hours"], minutes: ["minute", "minutes"], seconds: ["second", "seconds"] },
  countdownLive: "The party is on!",
  countdownPast: "Thank you for coming!",
  eventsHeading: "When & where",
  storyHeading: "Little moments",
  galleryHeading: "Snapshots",
  rsvpHeading: "Can you come?",
  rsvpDeadlinePrefix: "Please let us know by",
  rsvpClosed: "Replies are closed. We hope to see you there!",
  rsvpName: "Your name",
  rsvpPhone: "Phone (optional)",
  rsvpNote: "A note for the birthday child (optional)",
  rsvpGuests: "How many of you are coming?",
  rsvpChoiceGroup: "Your reply",
  rsvpChoices: {
    ATTENDING: "Yes, we’ll be there!",
    MAYBE: "Maybe",
    NOT_ATTENDING: "Sorry, we can’t come",
  },
  rsvpSend: "Send my reply",
  rsvpSending: "Sending…",
  rsvpThanks: "Thank you",
  rsvpThanksLine: {
    ATTENDING: "We’ve saved you a slice of cake.",
    MAYBE: "We hope you can make it. You can change your reply any time.",
    NOT_ATTENDING: "We’ll miss you! Thanks for letting us know.",
  },
  rsvpChange: "Change my reply",
  rsvpFewer: "One fewer",
  rsvpMore: "One more",
  contactsHeading: "Questions? Call us",
  call: "Call",
  whatsapp: "WhatsApp",
  closing: "See you at the party!",
  closingSignoff: "Love,",
  directions: "Directions",
  calendar: "Add to calendar",
  dressCode: "Dress up",
  madeWith: "Made with WelcomeMe",
} as const;

/** Motion — one vocabulary for the whole template (see DESIGN.md). */
export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;
/** Things a finger touched: the squash and the tag swinging in. */
export const SPRING_SQUASH = { type: "spring", duration: 0.35, bounce: 0.45 } as const;
export const SPRING_TAG = { type: "spring", duration: 0.65, bounce: 0.42 } as const;

/**
 * The bunch, in a 100 × 124 box: the knot every string meets, the big balloon,
 * and where the small ones float for 0–3 detail balloons. x/y is each
 * balloon's own knot; w its width (height is w × 1.3).
 */
export const BUNCH = {
  box: { w: 100, h: 120 },
  knot: { x: 50, y: 116 },
  big: { x: 50, y: 84, w: 54 },
  small: {
    0: [],
    1: [{ x: 84, y: 50, w: 29 }],
    2: [
      { x: 15, y: 58, w: 29 },
      { x: 85, y: 48, w: 29 },
    ],
    3: [
      { x: 14, y: 62, w: 28 },
      { x: 50, y: 27, w: 25 },
      { x: 86, y: 54, w: 28 },
    ],
  } as Record<number, { x: number; y: number; w: number }[]>,
};

/** Small balloons take these papers in order; the big one is always c1. */
export const SMALL_BALLOONS = ["c3", "c2", "paper"] as const;
