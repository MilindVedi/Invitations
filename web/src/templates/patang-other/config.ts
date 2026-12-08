/**
 * Everything about the Patang template that is not the owner's content:
 * palettes, the words the template says itself, and the kite's flight. The
 * owner's content comes from InvitationContent through model.ts.
 *
 * To make a variant: add a palette here (and to meta.ts) and select it with
 * `content.theme.palette`.
 */

export interface PatangPalette {
  /** The sky behind the hero, top to the horizon. */
  skyTop: string;
  skyLow: string;
  /** The page below the hero — the same sky, quieter. */
  page: string;
  /** A shade deeper than the page — fields, photo backs. */
  pageDeep: string;
  ink: string;
  inkSoft: string;
  /** Small coloured text (times, dates); passes 4.5:1 on page and low sky. */
  accent: string;
  /** Kite tissue: the body, the contrasting cap and tail, and the paint on it. */
  paper: string;
  paperCap: string;
  paint: string;
  /** Bamboo spine and bow. */
  bamboo: string;
  /** The manja (coated kite string). */
  manja: string;
  /** Terraces: the far hazy ones and our own whitewashed parapet. */
  roofFar: string;
  parapet: string;
  coping: string;
  /** The intro button. */
  button: string;
  buttonText: string;
}

export const PALETTES: Record<string, PatangPalette> = {
  uttarayan: {
    skyTop: "#86C6E4",
    skyLow: "#DCEFF7",
    page: "#E6F3F8",
    pageDeep: "#D3E8F1",
    ink: "#0E2A3F",
    inkSoft: "#36556A",
    accent: "#A3134C",
    paper: "#E8287A",
    paperCap: "#FFC93C",
    paint: "#FFF5DC",
    bamboo: "#7A5532",
    manja: "#C21F4A",
    roofFar: "#A9CBDB",
    parapet: "#F4EEE3",
    coping: "#D9CFBF",
    button: "#0E2A3F",
    buttonText: "#F2FAFD",
  },
  sandhya: {
    skyTop: "#EE8448",
    skyLow: "#FFDDB0",
    page: "#FCE9D2",
    pageDeep: "#F6D9B8",
    ink: "#36112D",
    inkSoft: "#653449",
    accent: "#8A2311",
    paper: "#5B2A86",
    paperCap: "#2FA36B",
    paint: "#FFE7B3",
    bamboo: "#5E3A1F",
    manja: "#3E1736",
    roofFar: "#E9A276",
    parapet: "#F3DCC1",
    coping: "#DDBD99",
    button: "#36112D",
    buttonText: "#FFF1DE",
  },
  varsha: {
    skyTop: "#8EA59A",
    skyLow: "#D6E0D6",
    page: "#E3E9E2",
    pageDeep: "#D2DBD1",
    ink: "#18261F",
    inkSoft: "#40534A",
    accent: "#952A1D",
    paper: "#D9412B",
    paperCap: "#F3EEDF",
    paint: "#FFF4E2",
    bamboo: "#5C4630",
    manja: "#2B3A33",
    roofFar: "#A8B9AE",
    parapet: "#E6E8E0",
    coping: "#C3C9BD",
    button: "#18261F",
    buttonText: "#EEF3EE",
  },
};

export const DEFAULT_PALETTE = "uttarayan";

export function paletteFor(name: string | undefined): PatangPalette {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

/** CSS custom properties for a palette, set on the template root. */
export function paletteVars(p: PatangPalette): Record<string, string> {
  return {
    "--pt-sky-top": p.skyTop,
    "--pt-sky-low": p.skyLow,
    "--pt-page": p.page,
    "--pt-page-deep": p.pageDeep,
    "--pt-ink": p.ink,
    "--pt-ink-soft": p.inkSoft,
    "--pt-accent": p.accent,
    "--pt-paper": p.paper,
    "--pt-paper-cap": p.paperCap,
    "--pt-paint": p.paint,
    "--pt-bamboo": p.bamboo,
    "--pt-manja": p.manja,
    "--pt-roof-far": p.roofFar,
    "--pt-parapet": p.parapet,
    "--pt-coping": p.coping,
    "--pt-button": p.button,
    "--pt-button-text": p.buttonText,
  };
}

/** Words the template says itself. Owner content never lives here. */
export const COPY = {
  open: "Fly the kite",
  openLabel: "Fly the kite and open the invitation",
  inviteOne: "invites you to",
  inviteMany: "invite you to",
  invitedPlain: "You’re invited to",
  and: "and",
  hostsHeading: "Your hosts",
  messageSignoff: "With love,",
  countdownUntil: "until",
  countdownLive: "It has begun. Come on up!",
  countdownPast: "Thank you for celebrating with us",
  countdownUnits: { days: ["day", "days"], hours: ["hour", "hours"], minutes: ["minute", "minutes"], seconds: ["second", "seconds"] },
  eventsHeading: "When and where",
  timeTo: "to",
  dressLabel: "Wear",
  directions: "Directions",
  calendar: "Add to calendar",
  storyHeading: "The story so far",
  galleryHeading: "Snapshots",
  rsvpHeading: "Will you join us?",
  rsvpDeadline: "Please reply by",
  rsvpClosed: "Replies are closed now. We hope to see you there.",
  rsvpName: "Your name",
  rsvpReplyLabel: "Your reply",
  rsvpChoices: {
    ATTENDING: "Yes, I’ll be there",
    MAYBE: "Not sure yet",
    NOT_ATTENDING: "Sorry, I can’t make it",
  },
  rsvpGuests: "How many of you are coming?",
  rsvpFewer: "One fewer guest",
  rsvpMore: "One more guest",
  rsvpPhone: "Phone (optional)",
  rsvpNote: "A note for the hosts (optional)",
  rsvpSend: "Send reply",
  rsvpSending: "Sending…",
  rsvpThanks: "Thank you",
  rsvpThanksLine: {
    ATTENDING: "We’ll save you a spot.",
    MAYBE: "We hope you can make it. You can change your reply any time.",
    NOT_ATTENDING: "You’ll be missed. Thank you for letting us know.",
  },
  rsvpChange: "Change my reply",
  contactsHeading: "Questions? Call us",
  call: "Call",
  whatsapp: "WhatsApp",
  closing: "Do come. It won’t be the same without you.",
  madeWith: "Made with WelcomeMe",
} as const;

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;

/**
 * The flight, simulated as springs (sky.tsx). Each gust retargets the kite;
 * positions are fractions of the way from the parapet (1) to the sky (0),
 * sideways drift in kite widths, tilt in degrees.
 */
export const FLIGHT = {
  gusts: [
    { at: 0, rise: 0.55, drift: -0.24, tilt: 14, scale: 0.9 },
    { at: 0.62, rise: 0.68, drift: 0.16, tilt: -12, scale: 0.92 },
    { at: 1.02, rise: 0.22, drift: -0.2, tilt: 10, scale: 0.97 },
    { at: 1.55, rise: 0.32, drift: 0.1, tilt: -7, scale: 0.98 },
    { at: 1.9, rise: 0, drift: 0, tilt: 0, scale: 1 },
  ],
  /** Translation spring (mass 1): a little under-damped, so each gust overshoots. */
  move: { stiffness: 42, damping: 7.2 },
  /** Tilt and scale snap round faster than the kite travels. */
  turn: { stiffness: 70, damping: 6.5 },
  /** Never longer than this, settled or not. */
  maxSeconds: 4.4,
  /** At rest: leaning on the parapet, tilted and a touch smaller (perspective). */
  rest: { tilt: -21, scale: 0.82 },
} as const;
