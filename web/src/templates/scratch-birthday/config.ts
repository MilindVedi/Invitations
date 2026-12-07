/**
 * Everything about the Scratch Card template that is not the owner's content:
 * palettes (card stock, ink, the prize panel and the foil), the words the card
 * prints itself, and the scratch tuning. The owner's content comes from
 * InvitationContent through model.ts.
 *
 * To make a variant: add a palette here and select it with
 * `content.theme.palette`.
 */

export interface FoilSpec {
  /** What the foil is called on the card: "silver", "gold", "foil". */
  name: string;
  /** Diagonal sheen across the foil, light to dark and back. */
  stops: string[];
  /** A rainbow layer laid over the metal (holographic foil only). */
  rainbow?: string[];
  /** The ink printed on top of the foil ("Scratch here"). */
  ink: string;
}

export interface ScratchPalette {
  label: string;
  /** Card stock: the ticket. */
  stock: string;
  /** The table under the ticket, punched holes and notches. */
  deep: string;
  /** Sunburst rays on the table. */
  ray: string;
  ink: string;
  inkSoft: string;
  /** Second printing colour: step numbers, rules, the serial. */
  print: string;
  /** Text on the print colour. */
  onPrint: string;
  /** The prize panel under the foil, and the countdown windows. */
  paper: string;
  paperInk: string;
  paperSoft: string;
  /** The rubber stamp ("Winner", "Claimed"). */
  stamp: string;
  foil: FoilSpec;
}

export const PALETTES: Record<string, ScratchPalette> = {
  pista: {
    label: "Silver on teal",
    stock: "#0D5C5A",
    deep: "#073D3C",
    ray: "#0A4A48",
    ink: "#FBF5E6",
    inkSoft: "#C3E2DC",
    print: "#FFCB45",
    onPrint: "#2A1F00",
    paper: "#FFF7E0",
    paperInk: "#14302F",
    paperSoft: "#47605E",
    stamp: "#B3123F",
    foil: {
      name: "silver",
      stops: ["#8F979E", "#E6E9EC", "#AEB5BB", "#F8F9FA", "#9AA1A8", "#D5D9DD"],
      ink: "#505860",
    },
  },
  rani: {
    label: "Gold on magenta",
    stock: "#93104F",
    deep: "#640A35",
    ray: "#7A0D42",
    ink: "#FFF3E8",
    inkSoft: "#F8CCDD",
    print: "#FFD54F",
    onPrint: "#3A1500",
    paper: "#FFF4E4",
    paperInk: "#3A0F22",
    paperSoft: "#71465A",
    stamp: "#0F6E66",
    foil: {
      name: "gold",
      stops: ["#9C7226", "#F1D488", "#C2913A", "#FFF0BA", "#A47A2A", "#E6C46E"],
      ink: "#5F410E",
    },
  },
  holo: {
    label: "Holographic on navy",
    stock: "#18225A",
    deep: "#0D133A",
    ray: "#131B4B",
    ink: "#F4F2FC",
    inkSoft: "#CACDEB",
    print: "#7DE3C8",
    onPrint: "#062A22",
    paper: "#F6F4FF",
    paperInk: "#141A44",
    paperSoft: "#4C5280",
    stamp: "#C2185B",
    foil: {
      name: "foil",
      stops: ["#A9B3C7", "#EEF1F6", "#BAC3D3", "#FFFFFF", "#A3ADC2", "#DDE2EA"],
      rainbow: ["#FF9ED8", "#FFE08A", "#9DF5C9", "#8FD3FF", "#C5A3FF", "#FF9ED8"],
      ink: "#4A5170",
    },
  },
};

export const DEFAULT_PALETTE = "pista";

export function paletteFor(name: string | undefined): ScratchPalette {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

/** CSS custom properties for a palette, set on the template root. */
export function paletteVars(p: ScratchPalette): Record<string, string> {
  return {
    "--sc-stock": p.stock,
    "--sc-deep": p.deep,
    "--sc-ray": p.ray,
    "--sc-ink": p.ink,
    "--sc-ink-soft": p.inkSoft,
    "--sc-print": p.print,
    "--sc-on-print": p.onPrint,
    "--sc-paper": p.paper,
    "--sc-paper-ink": p.paperInk,
    "--sc-paper-soft": p.paperSoft,
    "--sc-stamp": p.stamp,
    "--sc-foil": `linear-gradient(118deg, ${p.foil.stops.join(", ")})`,
    "--sc-rainbow": p.foil.rainbow ? `linear-gradient(62deg, ${p.foil.rainbow.join(", ")})` : "none",
    "--sc-foil-ink": p.foil.ink,
  };
}

/** Words the card prints itself. Owner content never lives here. */
export const COPY = {
  brand: "Lucky Card",
  series: "Birthday series",
  serialPrefix: "No.",
  /** Under the header when the owner left no subtitle. */
  tagline: (foil: string) => `Scratch the ${foil} to see what you’ve won`,
  foilLabel: "Scratch here",
  foilSub: "Every card wins",
  hintScratch: "Scratch with a finger or a mouse",
  reveal: "Reveal",
  revealLabel: "Reveal the prize without scratching",
  won: "You’ve won",
  /** "an evening with", by the hour of the first event. */
  withWhom: (hour: number | undefined) =>
    hour === undefined ? "a party with" : hour < 12 ? "a morning with" : hour < 17 ? "an afternoon with" : "an evening with",
  turning: "turning",
  winner: "Winner",
  issuedBy: "Issued by",
  countdownUntil: "until",
  countdownLive: "The party is on. Come up!",
  countdownPast: "Thank you for coming",
  countdownUnits: { days: ["day", "days"], hours: ["hour", "hours"], minutes: ["min", "mins"], seconds: ["sec", "secs"] },
  eventsHeading: "How to claim your prize",
  eventsOne: "How to claim",
  step: "Step",
  storyHeading: "The story so far",
  galleryHeading: "Previous draws",
  rsvpHeading: "Claim stub",
  rsvpLead: "Fill this in and tear along the line. We’ll keep a seat for you.",
  rsvpDeadlinePrefix: "Claim by",
  rsvpClosed: "Claims are closed now. Cake is still on.",
  rsvpName: "Name of claimant",
  rsvpChoiceLegend: "Tick one",
  rsvpChoices: {
    ATTENDING: "I’ll be there",
    MAYBE: "Not sure yet",
    NOT_ATTENDING: "Can’t make it",
  },
  rsvpGuests: "Number of people",
  rsvpFewer: "One fewer person",
  rsvpMore: "One more person",
  rsvpPhone: "Phone (optional)",
  rsvpNote: "Message for the winner (optional)",
  rsvpSend: "Send claim",
  rsvpSending: "Sending…",
  rsvpStamp: "Claimed",
  rsvpThanks: "Thank you",
  rsvpThanksLine: {
    ATTENDING: "Your seat is saved. Bring your appetite.",
    MAYBE: "We hope you can make it. You can change your reply any time.",
    NOT_ATTENDING: "You’ll be missed. Thank you for letting us know.",
  },
  rsvpChange: "Change reply",
  contactsHeading: "Helpline",
  call: "Call",
  whatsapp: "WhatsApp",
  termsHeading: "Terms and conditions",
  /** The small print. {dress} and {deadline} clauses are added from the site in model.ts. */
  terms: {
    cake: "Valid only with cake.",
    gifts: "Gifts optional, presence compulsory.",
    cash: "This prize cannot be exchanged for cash, or for staying home.",
    dress: (dress: string) => `Dress code: ${dress.replace(/\.$/, "")}.`,
    deadline: (date: string) => `Claims received after ${date} may be honoured, but with a look.`,
    dance: "Dancing is at the guest’s own risk.",
    playlist: "The winner’s decision on the playlist is final.",
  },
  closing: "Every card wins. See you there.",
  closingSignoff: "With love",
  directions: "Directions",
  calendar: "Add to calendar",
  dressCode: "Dress",
  madeWith: "Made with WelcomeMe",
} as const;

/** Scratch tuning. Sizes in CSS pixels. */
export const SCRATCH = {
  /** Brush radius for a mouse, and for a finger. */
  brushMouse: 17,
  brushTouch: 22,
  /** Share of the foil scratched off before the rest flakes away by itself. */
  threshold: 0.45,
  /** Flakes the leftover foil breaks into: columns × rows. */
  flakeCols: 7,
  flakeRows: 4,
  /** Longest flake fall + delay, then the canvas is gone (ms). */
  flakeTotal: 1450,
} as const;
