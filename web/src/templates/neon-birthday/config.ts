/**
 * Everything about Neon Night that is not the owner's content: palettes, the
 * words the template says itself, and timing. Owner content (names, events,
 * photos…) comes from InvitationContent through model.ts.
 */

export interface NeonPalette {
  /** Brick face where the sign's light falls. */
  wall: string;
  /** The ambient wall — behind all body text. */
  wallDim: string;
  /** Shadows, the clipboard. */
  wallDeep: string;
  mortar: string;
  /** Mortar where the sign's light falls. */
  mortarLit: string;
  /** Name tube (and stickers, highlighter). */
  tubeA: string;
  coreA: string;
  /** Number tube. */
  tubeB: string;
  coreB: string;
  /** Unlit glass. */
  glass: string;
  text: string;
  textSoft: string;
  /** Fluorescent flyer paper, and the alternate sheet for every other event. */
  paper: string;
  paperAlt: string;
  paperInk: string;
  paperSoft: string;
  /** The guest-list register page. */
  list: string;
  listInk: string;
  listSoft: string;
  listRule: string;
  listMargin: string;
  highlighter: string;
}

export const PALETTES: Record<string, NeonPalette> = {
  "hot-pink": {
    wall: "#6A2453",
    wallDim: "#3A1230",
    wallDeep: "#1F0819",
    mortar: "#2A0C22",
    mortarLit: "#3C1333",
    tubeA: "#FF4FA0",
    coreA: "#FFE9F4",
    tubeB: "#FFB23E",
    coreB: "#FFF4DE",
    glass: "#B99AB0",
    text: "#FCE8F1",
    textSoft: "#D8AFC6",
    paper: "#FFC468",
    paperAlt: "#FF9BC8",
    paperInk: "#3A0E2C",
    paperSoft: "#6A2F4C",
    list: "#FFF7EE",
    listInk: "#2E0B24",
    listSoft: "#6B4560",
    listRule: "#CFD6EE",
    listMargin: "#E8798F",
    highlighter: "#FF7DBA",
  },
  electric: {
    wall: "#2E3A85",
    wallDim: "#18204F",
    wallDeep: "#0A0F2E",
    mortar: "#10173F",
    mortarLit: "#1B2459",
    tubeA: "#B98BFF",
    coreA: "#F3EAFF",
    tubeB: "#3DEBFF",
    coreB: "#E6FDFF",
    glass: "#9AA3CC",
    text: "#E8ECFF",
    textSoft: "#AEB8EA",
    paper: "#CDBBFF",
    paperAlt: "#A6F2FF",
    paperInk: "#141A45",
    paperSoft: "#38407A",
    list: "#F6F7FF",
    listInk: "#141A45",
    listSoft: "#4C5384",
    listRule: "#CFD6F2",
    listMargin: "#F07A9A",
    highlighter: "#62F0FF",
  },
  sunset: {
    wall: "#8E3A27",
    wallDim: "#4E2018",
    wallDeep: "#260D09",
    mortar: "#633427",
    mortarLit: "#A4644C",
    tubeA: "#FF6F91",
    coreA: "#FFE9EE",
    tubeB: "#FF9838",
    coreB: "#FFF1DE",
    glass: "#C9A194",
    text: "#FFEDE3",
    textSoft: "#E7B9A4",
    paper: "#FFD3A8",
    paperAlt: "#FFB3C3",
    paperInk: "#3B140D",
    paperSoft: "#6E3527",
    list: "#FFF8F0",
    listInk: "#331109",
    listSoft: "#6E4A3E",
    listRule: "#E6D6CA",
    listMargin: "#E36F6F",
    highlighter: "#FFB067",
  },
};

export const DEFAULT_PALETTE = "hot-pink";

export function paletteFor(name: string | undefined): NeonPalette {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

export function paletteVars(p: NeonPalette): Record<string, string> {
  return {
    "--nn-wall": p.wall,
    "--nn-wall-dim": p.wallDim,
    "--nn-wall-deep": p.wallDeep,
    "--nn-tube-a": p.tubeA,
    "--nn-core-a": p.coreA,
    "--nn-tube-b": p.tubeB,
    "--nn-core-b": p.coreB,
    "--nn-glass": p.glass,
    "--nn-text": p.text,
    "--nn-text-soft": p.textSoft,
    "--nn-paper": p.paper,
    "--nn-paper-alt": p.paperAlt,
    "--nn-paper-ink": p.paperInk,
    "--nn-paper-soft": p.paperSoft,
    "--nn-list": p.list,
    "--nn-list-ink": p.listInk,
    "--nn-list-soft": p.listSoft,
    "--nn-list-rule": p.listRule,
    "--nn-list-margin": p.listMargin,
    "--nn-highlighter": p.highlighter,
  };
}

/** Words the template says itself. Owner content never lives here. */
export const COPY = {
  switchLabel: "Neon sign",
  switchTape: "sign",
  switchHint: "Flip the switch",
  hostedBy: "Hosted by",
  countdownLead: "Doors open in",
  countdownDays: (n: number) => (n === 1 ? "day" : "days"),
  countdownLive: "Doors are open",
  countdownPast: "What a night. Thank you for coming.",
  eventsHeading: "The plan",
  storyFallback: "The story so far",
  galleryHeading: "Snapshots",
  galleryRegion: "Snapshots — scroll sideways",
  galleryPrevious: "Previous photos",
  galleryNext: "More photos",
  rsvpHeading: "Get on the list",
  rsvpDeadlinePrefix: "Reply by",
  rsvpClosedHeading: "The list is closed",
  rsvpClosed: "Replies have closed. If you’re already on it, see you there.",
  rsvpName: "Your name",
  rsvpReply: "Your reply",
  rsvpChoices: {
    ATTENDING: "I’m in",
    MAYBE: "Maybe",
    NOT_ATTENDING: "Can’t make it",
  },
  rsvpGuests: "How many of you?",
  rsvpFewer: "One fewer",
  rsvpMore: "One more",
  rsvpPhone: "Phone (optional)",
  rsvpNote: "A note for the birthday (optional)",
  rsvpSend: "Put me on the list",
  rsvpSending: "Adding you…",
  rsvpThanks: {
    ATTENDING: "You’re on the list",
    MAYBE: "Pencilled in",
    NOT_ATTENDING: "We’ll miss you",
  },
  rsvpThanksLine: {
    ATTENDING: "Your spot is saved. Come ready to dance.",
    MAYBE: "We’ve kept a spot for you. Change your reply any time.",
    NOT_ATTENDING: "Thanks for letting us know. We’ll raise a glass to you.",
  },
  rsvpChange: "Change my reply",
  contactsHeading: "Questions?",
  call: "Call",
  whatsapp: "WhatsApp",
  directions: "Directions",
  calendar: "Add to calendar",
  dressCode: "Dress code",
  closing: "See you on the dance floor",
  closingSignoff: "Love",
  madeWith: "Made with WelcomeMe",
} as const;

/** The power-on: the sign waits this long in the dark before striking by itself. */
export const AUTO_POWER_MS = 1700;
/** One clock for the whole strike sequence (neon.css keyframes are percentages of it). */
export const STRIKE_MS = 3000;

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;
