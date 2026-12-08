/**
 * Everything about the Chitthi template that is not the owner's content:
 * palettes, the words the template says itself, and motion timing. The
 * owner's content comes from InvitationContent through model.ts.
 *
 * To make a variant: add a palette here and select it with
 * `content.theme.palette`.
 */

export interface ChitthiPalette {
  /** The desk the letter lies on — the page ground. */
  ground: string;
  /** Text on the ground, its quieter tone, and the one accent for small type there. */
  on: string;
  onSoft: string;
  onAccent: string;
  /** The letter-card paper, and its shade at the folds. */
  paper: string;
  paperShade: string;
  /** Government printing ink: the form's labels, rules, the stamp. */
  print: string;
  /** Fountain-pen ink: everything handwritten. */
  pen: string;
  /** The body text on paper. */
  text: string;
  /** Postmark ink. */
  mark: string;
  /** The stamp's second colour. */
  stamp: string;
  /** Red-and-blue airmail chevrons round the paper's edge (aerogramme only). */
  airmail: boolean;
}

export const PALETTES: Record<string, ChitthiPalette> = {
  inland: {
    ground: "#1F3352",
    on: "#EEF2F8",
    onSoft: "#B9C8DC",
    onAccent: "#E9C77B",
    paper: "#CFE0EE",
    paperShade: "#B3C9DE",
    print: "#24477A",
    pen: "#1B2E78",
    text: "#1C2A3E",
    mark: "#2C2333",
    stamp: "#A8323F",
    airmail: false,
  },
  aerogramme: {
    ground: "#E4E8EC",
    on: "#1B2638",
    onSoft: "#46546B",
    onAccent: "#A3253A",
    paper: "#DCE8F3",
    paperShade: "#C2D4E6",
    print: "#1F3E8C",
    pen: "#14286E",
    text: "#1B2638",
    mark: "#26232E",
    stamp: "#A3253A",
    airmail: true,
  },
  postcard: {
    ground: "#3A2618",
    on: "#F5E9D0",
    onSoft: "#D6C29F",
    onAccent: "#EBB656",
    paper: "#EEDBA6",
    paperShade: "#D8C186",
    print: "#863619",
    pen: "#233466",
    text: "#2E2416",
    mark: "#2A211D",
    stamp: "#863619",
    airmail: false,
  },
};

export const DEFAULT_PALETTE = "inland";

export function paletteFor(name: string | undefined): ChitthiPalette {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

/** CSS custom properties for a palette, set on the template root. */
export function paletteVars(p: ChitthiPalette): Record<string, string> {
  return {
    "--ch-ground": p.ground,
    "--ch-on": p.on,
    "--ch-on-soft": p.onSoft,
    "--ch-on-accent": p.onAccent,
    "--ch-paper": p.paper,
    "--ch-paper-shade": p.paperShade,
    "--ch-print": p.print,
    "--ch-pen": p.pen,
    "--ch-text": p.text,
    "--ch-mark": p.mark,
    "--ch-stamp": p.stamp,
    "--ch-airmail": p.airmail ? "1" : "0",
  };
}

/** Words the template says itself. Owner content never lives here. */
export const COPY = {
  // The outside of the folded letter
  formName: "Inland letter card",
  formNameHi: "अन्तर्देशीय पत्र-कार्ड",
  to: "To,",
  addressee: ["Everyone dear to us,", "wherever you are"],
  from: "Sender’s name and address",
  pin: "PIN",
  stampWord: "पत्र",
  backNote: "Nothing is to be enclosed in this letter",
  backNoteHi: "इसके अन्दर कुछ न रखें",
  openHint: "Tap to open the letter",
  openLabel: "Open the letter",

  // The letter
  salutation: "Dear all,",
  carries: "This letter brings you an invitation:",
  comeTo: "Please come to",
  come: "Please come",
  on: "on",
  at: "at",
  several: "There is more than one gathering",
  severalDetails: "Every detail is written out below.",
  plea: "It would mean a great deal to have you with us.",
  signoff: "With love,",
  /** Signs the letter when the owner listed no hosts. */
  signFallback: "all of us",
  ps: "P.S.",
  psReply: "Please send us your reply by",

  // The page
  countdownUntil: "until",
  countdownUnits: {
    days: ["day", "days"],
    hours: ["hour", "hours"],
    minutes: ["minute", "minutes"],
  },
  countdownLive: "It has begun. Come in.",
  countdownPast: "Thank you for coming",
  eventsHeading: "Where and when",
  labelDate: "Date",
  labelTime: "Time",
  labelPlace: "Place",
  labelDress: "Dress",
  labelNote: "Note",
  directions: "Directions",
  calendar: "Add to calendar",
  storyHeading: "Over the years",
  galleryHeading: "Photographs",
  rsvpHeading: "Will you come?",
  rsvpCard: "Reply card",
  rsvpNoStamp: "No stamp needed",
  rsvpDeadline: "Please reply by",
  rsvpClosed: "Replies are closed now. We hope to see you there.",
  rsvpName: "Your name",
  rsvpPhone: "Phone (optional)",
  rsvpNote: "A note for the hosts (optional)",
  rsvpChoiceLegend: "Your reply",
  rsvpChoices: {
    ATTENDING: "Yes, I’ll be there",
    MAYBE: "Not sure yet",
    NOT_ATTENDING: "Sorry, I can’t come",
  },
  rsvpGuests: "How many of you?",
  rsvpFewer: "One fewer guest",
  rsvpMore: "One more guest",
  rsvpSend: "Send reply",
  rsvpSending: "Sending…",
  rsvpThanks: "Received with thanks",
  rsvpThanksLine: {
    ATTENDING: "Your reply is in the post. We’ll see you there.",
    MAYBE: "We hope you can make it. You can change your reply any time.",
    NOT_ATTENDING: "You’ll be missed. Thank you for letting us know.",
  },
  rsvpChange: "Change my reply",
  contactsHeading: "If you need us",
  call: "Call",
  whatsapp: "WhatsApp",
  closing: "See you soon",
  madeWith: "Made with WelcomeMe",
} as const;

/**
 * Motion — one vocabulary for the whole template (see DESIGN.md). Times in ms;
 * the CSS durations in chitthi.css are written to match.
 */
export const TIMING = {
  /** Tap → the postmark lands and the card settles. */
  stamp: 900,
  /** Postmark landed → the letter is fully open and the page unlocks. */
  unfold: 1700,
  /** Reduced motion: the folded card cross-fades into the open letter. */
  reducedStamp: 500,
  reducedUnfold: 450,
} as const;

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
