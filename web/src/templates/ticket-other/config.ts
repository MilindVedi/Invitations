/**
 * Everything about the Ticket template that is not the owner's content:
 * palettes, the words the template says itself (including what is printed on
 * the card) and the timing of the booking-window sequence. Owner content
 * comes from InvitationContent through model.ts.
 *
 * Wording stays occasion-neutral: the owner's title says what the event is.
 */

export interface TicketPalette {
  /** The booking-office wall — the page ground. */
  ground: string;
  /** Inside the booking window, behind the press. */
  window: string;
  /** Fields and the countdown band. */
  raised: string;
  text: string;
  textSoft: string;
  /** Dates, links, small rules on the page. */
  accent: string;
  /** The card itself and what is printed on it. */
  card: string;
  cardInk: string;
  cardSoft: string;
  /** The dating press's ribbon — violet, as on the real thing. */
  stamp: string;
  iron: string;
  ironLit: string;
  brass: string;
  /** The window's sill, where the ticket is pushed through. */
  sill: string;
  /** The timetable board (events). */
  board: string;
  boardInk: string;
  boardSoft: string;
  boardTime: string;
  buttonBg: string;
  buttonInk: string;
  /** Printed on the card: the class of travel. */
  className: string;
}

export const PALETTES: Record<string, TicketPalette> = {
  second: {
    ground: "#6E2A22",
    window: "#3A1510",
    raised: "#7D3529",
    text: "#F8ECD6",
    textSoft: "#E8CDB6",
    accent: "#F3C45A",
    card: "#E7D2A0",
    cardInk: "#2A1C12",
    cardSoft: "#5B4630",
    stamp: "#5A3A8C",
    iron: "#24252A",
    ironLit: "#55585F",
    brass: "#C99A3E",
    sill: "#A8794C",
    board: "#1D2A24",
    boardInk: "#F2EAD6",
    boardSoft: "#BFC9BF",
    boardTime: "#F3C45A",
    buttonBg: "#F3C45A",
    buttonInk: "#2A160F",
    className: "Second class",
  },
  first: {
    ground: "#E4E8D8",
    window: "#2C3B31",
    raised: "#D6DDC7",
    text: "#1C2A20",
    textSoft: "#45564A",
    accent: "#1F5A39",
    card: "#86BA8F",
    cardInk: "#0F2418",
    cardSoft: "#24432F",
    stamp: "#3F2470",
    iron: "#22262A",
    ironLit: "#5A6168",
    brass: "#C29A45",
    sill: "#9A7A55",
    board: "#22372B",
    boardInk: "#EEF0E4",
    boardSoft: "#BCCABF",
    boardTime: "#F1C75A",
    buttonBg: "#1F5A39",
    buttonInk: "#F4F6EC",
    className: "First class",
  },
  platform: {
    ground: "#142038",
    window: "#0A1222",
    raised: "#1D2B48",
    text: "#F1EAD9",
    textSoft: "#C3CADA",
    accent: "#F4BE4F",
    card: "#EBC3BA",
    cardInk: "#2A1618",
    cardSoft: "#5E3A3A",
    stamp: "#3F2A78",
    iron: "#2A2D35",
    ironLit: "#646A78",
    brass: "#D2A54A",
    sill: "#7B6A58",
    board: "#0B1222",
    boardInk: "#F1EAD9",
    boardSoft: "#B5BDCF",
    boardTime: "#F4BE4F",
    buttonBg: "#F4BE4F",
    buttonInk: "#141C30",
    className: "Night mail",
  },
};

export const DEFAULT_PALETTE = "second";

export function paletteFor(name: string | undefined): TicketPalette {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

/** CSS custom properties for a palette, set on the template root. */
export function paletteVars(p: TicketPalette): Record<string, string> {
  return {
    "--tk-ground": p.ground,
    "--tk-window": p.window,
    "--tk-raised": p.raised,
    "--tk-text": p.text,
    "--tk-text-soft": p.textSoft,
    "--tk-accent": p.accent,
    "--tk-card": p.card,
    "--tk-card-ink": p.cardInk,
    "--tk-card-soft": p.cardSoft,
    "--tk-stamp": p.stamp,
    "--tk-iron": p.iron,
    "--tk-iron-lit": p.ironLit,
    "--tk-brass": p.brass,
    "--tk-sill": p.sill,
    "--tk-board": p.board,
    "--tk-board-ink": p.boardInk,
    "--tk-board-soft": p.boardSoft,
    "--tk-board-time": p.boardTime,
    "--tk-btn-bg": p.buttonBg,
    "--tk-btn-ink": p.buttonInk,
  };
}

/** Words the template says itself. Owner content never lives here. */
export const COPY = {
  /** Printed on the card (set in capitals there, as real tickets are). */
  card: {
    railway: "W.M. Rly.",
    serialPrefix: "No.",
    from: "From",
    to: "To",
    fromHome: "Your home",
    special: "Special",
    fare: "Fare",
    fareValue: "Nil",
    admit: "Admit all",
    openDate: "Date to follow",
    stampLabel: "Date of journey",
  },
  hint: "Tap the press for your ticket",
  openLabel: "Issue your ticket and open the invitation",
  skipLabel: "Show the ticket now",
  inviteOne: "invites you",
  inviteMany: "invite you",
  invitedPlain: "You are invited",
  hostsHeading: "Your hosts",
  messageSignoff: "With love,",
  countdownUnits: {
    days: ["day to go", "days to go"],
    hours: ["hour to go", "hours to go"],
    minutes: ["minute to go", "minutes to go"],
  },
  countdownAnd: "and",
  countdownUntil: "until",
  countdownOn: "on",
  countdownLive: "It has begun — come along",
  countdownPast: "Thank you for coming along",
  eventsHeading: "Timetable",
  eventsTime: "Time",
  eventsWhat: "What and where",
  dressLabel: "Wear",
  directions: "Directions",
  calendar: "Add to calendar",
  storyHeading: "Along the way",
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
    ATTENDING: "Yes, we’ll be there",
    MAYBE: "Not sure yet",
    NOT_ATTENDING: "Sorry, we can’t make it",
  },
  rsvpSend: "Send reply",
  rsvpSending: "Sending…",
  rsvpThanks: "Thank you",
  rsvpThanksLine: {
    ATTENDING: "Your seat is booked. See you there.",
    MAYBE: "We hope you can make it. You can change your reply any time.",
    NOT_ATTENDING: "You’ll be missed. Thank you for letting us know.",
  },
  rsvpChange: "Change my reply",
  rsvpFewer: "One fewer guest",
  rsvpMore: "One more guest",
  contactsHeading: "Questions? Call us",
  call: "Call",
  whatsapp: "WhatsApp",
  closing: "Wishing you a happy and pleasant journey",
  closingSignoff: "See you there,",
  madeWith: "Made with WelcomeMe",
} as const;

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;

/**
 * The booking-window sequence, in ms from the tap. The CSS keyframes in
 * ticket.css use the same numbers (as --tk-* delays set from here), so the
 * whole thing is tuned in one place.
 */
export const TIMING = {
  /** The card feeds out of the press's slot to the die. */
  feed: [0, 520],
  /** The ram comes down — the thunk — and lifts again. */
  press: [560, 760],
  /** The card comes out of the window and lands on the sill, toward you. */
  deliver: [900, 1600],
  /** The TC's punch comes in, clips, and goes. */
  punch: [1700, 2600],
  /** The hole appears and the chad falls, at the clip. */
  clip: 2080,
  /** Page unlocks. */
  open: 2900,
  /** Reduced motion: the finished state fades in. */
  reduced: 450,
} as const;
