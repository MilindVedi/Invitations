/**
 * Everything about the Crayon template that is not the owner's content:
 * the crayon boxes (palettes), the words the template says itself and the
 * drawing's pacing. Owner content comes from InvitationContent via model.ts.
 *
 * To add a box: add an entry to PALETTES and select it with
 * `content.theme.palette`.
 */

export interface CrayonBox {
  /** Drawing-book paper. Every small text sits on it, in `ink`. */
  paper: string;
  /** A shade of the paper: spiral holes, photo backs, the countdown's band. */
  paperShade: string;
  /** All reading text. Dark graphite, never a crayon colour. */
  ink: string;
  inkSoft: string;
  /** Ruled lines and the margin line of the lined pages. */
  rule: string;
  margin: string;
  /** The drawing book's card cover and the words printed on it. */
  cover: string;
  coverInk: string;
  /** Crayons the name is written in, one per letter, in turn — all dark enough to read on paper. */
  letters: string[];
  /** The crayons for the picture. */
  age: string;
  sun: string;
  rays: string;
  sky: string;
  grass: string;
  kid: string;
  hat: string;
  cake: string;
  icing: string;
  candle: string;
  flame: string;
  flower: string;
  /** Underlines, stickers and colouring-in around the page, cycled in order. */
  marks: string[];
}

export const PALETTES: Record<string, CrayonBox> = {
  classic: {
    paper: "#FBFBF8",
    paperShade: "#ECECE6",
    ink: "#23263A",
    inkSoft: "#4A4E63",
    rule: "#B8CCEA",
    margin: "#EE9A9A",
    cover: "#2867D2",
    coverInk: "#FFFFFF",
    letters: ["#E0352B", "#2867D2", "#2E9E48", "#7446BF", "#E8711A"],
    age: "#E0352B",
    sun: "#F5BE1A",
    rays: "#F07D1E",
    sky: "#4B8FE0",
    grass: "#2E9E48",
    kid: "#33333D",
    hat: "#7446BF",
    cake: "#F07D1E",
    icing: "#E0352B",
    candle: "#2867D2",
    flame: "#F5A41A",
    flower: "#E0352B",
    marks: ["#E0352B", "#2867D2", "#F5BE1A", "#2E9E48", "#7446BF"],
  },
  pastel: {
    paper: "#FCFBFD",
    paperShade: "#EEEBF2",
    ink: "#2A2440",
    inkSoft: "#524B69",
    rule: "#C6D3EE",
    margin: "#F0A9C2",
    cover: "#8E6BD8",
    coverInk: "#FFFFFF",
    letters: ["#C2417A", "#7655C8", "#2B9483", "#D9604A", "#3C7FC4"],
    age: "#C2417A",
    sun: "#F6D66B",
    rays: "#F7A47C",
    sky: "#7EBDEB",
    grass: "#76C9A1",
    kid: "#4A3F66",
    hat: "#7EBDEB",
    cake: "#F4A0BE",
    icing: "#8E6BD8",
    candle: "#76C9A1",
    flame: "#F7A47C",
    flower: "#C2417A",
    marks: ["#F4A0BE", "#8E6BD8", "#76C9A1", "#7EBDEB", "#F6D66B"],
  },
  jungle: {
    paper: "#F6F6EE",
    paperShade: "#E8E8DC",
    ink: "#1F2A1F",
    inkSoft: "#454F40",
    rule: "#BFD3C2",
    margin: "#E2A27E",
    cover: "#2D7F36",
    coverInk: "#FFFFFF",
    letters: ["#2D7F36", "#D2541A", "#1C7F86", "#7A4E26", "#B8322A"],
    age: "#D2541A",
    sun: "#F2A21B",
    rays: "#E0611F",
    sky: "#2E9AA2",
    grass: "#5E9E2A",
    kid: "#4A3420",
    hat: "#E0611F",
    cake: "#8A5A2E",
    icing: "#F2A21B",
    candle: "#2D7F36",
    flame: "#E0611F",
    flower: "#B8322A",
    marks: ["#F2A21B", "#2D7F36", "#E0611F", "#1C7F86", "#8DBA2F"],
  },
};

export const DEFAULT_PALETTE = "classic";

export function paletteFor(name: string | undefined): CrayonBox {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

/** CSS custom properties for a box, set on the template root. */
export function paletteVars(p: CrayonBox): Record<string, string> {
  const vars: Record<string, string> = {
    "--cr-paper": p.paper,
    "--cr-paper-shade": p.paperShade,
    "--cr-ink": p.ink,
    "--cr-ink-soft": p.inkSoft,
    "--cr-rule": p.rule,
    "--cr-margin": p.margin,
    "--cr-cover": p.cover,
    "--cr-cover-ink": p.coverInk,
  };
  p.marks.forEach((c, i) => (vars[`--cr-mark-${i}`] = c));
  return vars;
}

/** Words the template says itself. Owner content never lives here. */
export const COPY = {
  coverTitle: "Drawing Book",
  coverName: "Name",
  coverAge: "Age",
  coverInvite: "You’re invited",
  open: "Open the drawing book",
  hostsHeading: "Love from",
  countdownHeading: "Counting the sleeps",
  countdownUntil: "until",
  countdownLive: "The party has started!",
  countdownPast: "Thank you for coming to the party",
  countdownUnits: { days: ["day", "days"], hours: ["hour", "hours"], minutes: ["minute", "minutes"], seconds: ["second", "seconds"] },
  eventsHeading: "Where and when",
  eventsHeadingOne: "Where and when",
  storyHeading: "Little stories",
  galleryHeading: "Photos",
  rsvpHeading: "Will you come?",
  rsvpDeadlinePrefix: "Please tell us by",
  rsvpClosed: "Replies are closed now. We hope to see you there!",
  rsvpName: "Your name",
  rsvpChoiceLegend: "Your reply",
  rsvpChoices: {
    ATTENDING: "Yes, we’re coming",
    MAYBE: "Not sure yet",
    NOT_ATTENDING: "Sorry, we can’t come",
  },
  rsvpGuests: "How many of you, children included?",
  rsvpFewer: "One fewer guest",
  rsvpMore: "One more guest",
  rsvpPhone: "Phone (optional)",
  rsvpNote: "A note for the birthday child (optional)",
  rsvpSend: "Send reply",
  rsvpSending: "Sending…",
  rsvpThanks: "Thank you",
  rsvpThanksLine: {
    ATTENDING: "See you at the party. Bring your best dance moves.",
    MAYBE: "We hope you can make it. You can change your reply any time.",
    NOT_ATTENDING: "We’ll miss you. Thank you for letting us know.",
  },
  rsvpChange: "Change reply",
  contactsHeading: "Questions? Call us",
  call: "Call",
  whatsapp: "WhatsApp",
  closing: "See you at the party!",
  directions: "Directions",
  calendar: "Add to calendar",
  dressCode: "Dress up",
  madeWith: "Made with WelcomeMe",
} as const;

/**
 * The drawing's pacing, in ms from the moment the cover is lifted. Strokes
 * inside each group are spaced evenly through the group's window, so a long
 * name writes faster rather than making the guest wait longer.
 */
export const TIMING = {
  coverFlip: 720,
  sky: [560, 1100],
  sun: [700, 1700],
  letters: [1000, 2900],
  age: [2950, 3750],
  kid: [3500, 4450],
  cake: [3700, 4800],
  grass: [4500, 5100],
  fills: [4700, 5600],
  /** After this the stage is "open": every stroke drawn, nothing animating. */
  settle: 5800,
} as const;

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
