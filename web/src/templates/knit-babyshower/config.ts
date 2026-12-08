/**
 * Everything about the Sweater template that is not the owner's content:
 * palettes (the ground the page is knitted in and the two wools of the
 * sweater), the words the template says itself, and motion timing. The
 * owner's content comes from InvitationContent through model.ts.
 *
 * To make a variant: add a palette here and select it with
 * `content.theme.palette`.
 */

export interface KnitPalette {
  /** The page: a plain wool ground. */
  ground: string;
  /** Slightly deeper ground for the countdown band and the error note. */
  groundDeep: string;
  ink: string;
  inkSoft: string;
  /** Small coloured text (times, dates) — passes 4.5:1 on ground. */
  accent: string;
  /** The sweater's main wool, and its ball. */
  wool: string;
  /** The colourwork wool (initials and the zigzag bands), and its ball. */
  motif: string;
  /** Aluminium or bamboo needles. */
  needle: string;
  /** "dark" grounds get light stitch-texture, "light" grounds dark. */
  tone: "light" | "dark";
}

export const PALETTES: Record<string, KnitPalette> = {
  sarson: {
    ground: "#D9A03A",
    groundDeep: "#CC9230",
    ink: "#3A2412",
    inkSoft: "#4F3216",
    accent: "#6A1E0B",
    wool: "#F2E4C4",
    motif: "#9A3B1A",
    needle: "#5B6870",
    tone: "light",
  },
  neel: {
    ground: "#24305A",
    groundDeep: "#1C274C",
    ink: "#F3EAD8",
    inkSoft: "#CDC6D9",
    accent: "#E8B95A",
    wool: "#D8C9AA",
    motif: "#33468C",
    needle: "#C9CED6",
    tone: "dark",
  },
  geru: {
    ground: "#A9B897",
    groundDeep: "#9DAD8A",
    ink: "#20301E",
    inkSoft: "#33452F",
    accent: "#6E2510",
    wool: "#B5532B",
    motif: "#F1E3C6",
    needle: "#7A4E26",
    tone: "light",
  },
};

export const DEFAULT_PALETTE = "sarson";

export function paletteFor(name: string | undefined): KnitPalette {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

/** CSS custom properties for a palette, set on the template root. */
export function paletteVars(p: KnitPalette): Record<string, string> {
  return {
    "--kn-ground": p.ground,
    "--kn-ground-deep": p.groundDeep,
    "--kn-ink": p.ink,
    "--kn-ink-soft": p.inkSoft,
    "--kn-accent": p.accent,
    "--kn-wool": p.wool,
    "--kn-motif": p.motif,
    "--kn-needle": p.needle,
    "--kn-texture": stockinette(p.tone === "dark" ? "rgba(255,255,255,0.035)" : "rgba(60,30,0,0.05)"),
  };
}

/** The ground's faint knitted texture: one V stitch, tiled. Static, no filters. */
function stockinette(colour: string): string {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 9'><path d='M2.4 1.6L5 8.4L7.6 1.6' fill='none' stroke='${colour}' stroke-width='3.4' stroke-linecap='round' stroke-linejoin='round'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/** Words the template says itself. Owner content never lives here. */
export const COPY = {
  and: "and",
  gateLine: "Something small is on Nani’s needles",
  open: "Open the invitation",
  hostsHeading: "With love from",
  countdownUntil: "until the",
  countdownLive: "It’s happening now",
  countdownPast: "Thank you for all the blessings",
  countdownUnits: { days: ["day", "days"], hours: ["hour", "hours"], minutes: ["minute", "minutes"], seconds: ["second", "seconds"] },
  eventsHeading: "When & where",
  storyHeading: "Our story so far",
  galleryHeading: "A few favourites",
  rsvpHeading: "Will you come?",
  rsvpDeadlinePrefix: "Please reply by",
  rsvpClosed: "Replies are closed now. We hope to see you there.",
  rsvpName: "Your name",
  rsvpChoiceLegend: "Your reply",
  rsvpChoices: {
    ATTENDING: "Yes, I’ll be there",
    MAYBE: "Not sure yet",
    NOT_ATTENDING: "Sorry, I can’t come",
  },
  rsvpGuests: "How many of you?",
  rsvpFewer: "One fewer guest",
  rsvpMore: "One more guest",
  rsvpPhone: "Phone (optional)",
  rsvpNote: "A note or a blessing (optional)",
  rsvpSend: "Send my reply",
  rsvpSending: "Sending…",
  rsvpThanks: "Thank you",
  rsvpThanksLine: {
    ATTENDING: "Your seat is kept. Come hungry, and bring your blessings.",
    MAYBE: "We hope you can make it. You can change your reply any time.",
    NOT_ATTENDING: "You’ll be missed. Thank you for your blessings all the same.",
  },
  rsvpChange: "Change my reply",
  contactsHeading: "Questions or directions",
  call: "Call",
  whatsapp: "WhatsApp",
  closing: "Come and bless the little one",
  closingSignoff: "With love",
  directions: "Directions",
  calendar: "Add to calendar",
  dressCode: "Dress",
  madeWith: "Made with WelcomeMe",
  /** Alt text for the knitted sweater. */
  sweaterAlt: "A hand-knitted baby sweater with the initials",
} as const;

/**
 * Motion — one vocabulary for the whole template (see DESIGN.md). Times in ms.
 * Row timing is mirrored in knit.css (--kn-step, --kn-row-ms).
 */
export const TIMING = {
  /** Between one row and the next. */
  step: 72,
  /** One row sliding off the needle. */
  row: 300,
  /** After the last row: the names, then subtitle, date and place. */
  afterRows: 200,
} as const;

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
