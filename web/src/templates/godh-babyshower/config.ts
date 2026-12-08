/**
 * Everything about the Godh template that is not the owner's content: the
 * silk palettes, the words the template says itself and the drop's timing.
 * The owner's content comes from InvitationContent through model.ts.
 *
 * To make a variant: add a palette here (and to meta.ts) and select it with
 * `content.theme.palette`.
 */

export interface GodhPalette {
  /** The sari's body silk, its sheen and the shade in its folds. */
  silk: string;
  silkLit: string;
  silkShade: string;
  /** What the sari lies on — only seen beside it on wide screens. */
  floor: string;
  ink: string;
  inkSoft: string;
  /** Small coloured text (times, dates); passes 4.5:1 on the silk. */
  accent: string;
  /** The ground of the woven border (pallu band and selvedges). */
  field: string;
  /** The border's second colour: the small woven motifs. */
  motif: string;
  /** Zari: body, highlight and shadow of the metallic thread. */
  gold: string;
  goldLit: string;
  goldDeep: string;
  /** Fine handloom grain, tinted per silk. */
  grain: { rgb: [number, number, number]; alpha: number };
}

export const PALETTES: Record<string, GodhPalette> = {
  haldi: {
    silk: "#E9B422",
    silkLit: "#F6CC52",
    silkShade: "#C48D14",
    floor: "#2B1E14",
    ink: "#3A2108",
    inkSoft: "#5C3A10",
    accent: "#7A1424",
    field: "#7A1424",
    motif: "#3D7A45",
    gold: "#D9A93A",
    goldLit: "#F7DE8E",
    goldDeep: "#9C7020",
    grain: { rgb: [0.45, 0.28, 0.05], alpha: 0.07 },
  },
  paithani: {
    silk: "#1E5E46",
    silkLit: "#2B765A",
    silkShade: "#123F2F",
    floor: "#14110E",
    ink: "#F6EBD0",
    inkSoft: "#CAD8C2",
    accent: "#E8C670",
    field: "#8E1A52",
    motif: "#F08AB2",
    gold: "#D6AE55",
    goldLit: "#F3DB95",
    goldDeep: "#9A7630",
    grain: { rgb: [0.85, 0.95, 0.85], alpha: 0.035 },
  },
  rani: {
    silk: "#B0144F",
    silkLit: "#C62762",
    silkShade: "#860C3A",
    floor: "#1F1216",
    ink: "#FFF1DE",
    inkSoft: "#F7D3DC",
    accent: "#F6D57E",
    field: "#145A3C",
    motif: "#F08AAE",
    gold: "#E0B655",
    goldLit: "#F8DE96",
    goldDeep: "#A07A2C",
    grain: { rgb: [1, 0.85, 0.88], alpha: 0.035 },
  },
};

export const DEFAULT_PALETTE = "haldi";

export function paletteFor(name: string | undefined): GodhPalette {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

/** Fine fractal noise: the slub of raw silk. */
function grain({ rgb: [r, g, b], alpha }: GodhPalette["grain"]): string {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} 0 0 0 ${alpha * 9} -${alpha * 4}'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>`;
  return `url("data:image/svg+xml,${svg.replace(/</g, "%3C").replace(/>/g, "%3E").replace(/"/g, "'")}")`;
}

/** CSS custom properties for a palette, set on the template root. */
export function paletteVars(p: GodhPalette): Record<string, string> {
  return {
    "--gd-silk": p.silk,
    "--gd-silk-lit": p.silkLit,
    "--gd-silk-shade": p.silkShade,
    "--gd-floor": p.floor,
    "--gd-ink": p.ink,
    "--gd-ink-soft": p.inkSoft,
    "--gd-accent": p.accent,
    "--gd-field": p.field,
    "--gd-motif": p.motif,
    "--gd-gold": p.gold,
    "--gd-gold-lit": p.goldLit,
    "--gd-gold-deep": p.goldDeep,
    "--gd-grain": grain(p.grain),
  };
}

/** Words the template says itself. Owner content never lives here. */
export const COPY = {
  and: "and",
  invited: "You’re invited to a godh bharai",
  open: "Fill her lap with blessings",
  familiesHeading: "With love from the families",
  countdownUntil: "until the",
  countdownLive: "The celebration has begun",
  countdownPast: "Thank you for your blessings",
  countdownUnits: {
    days: ["day", "days"],
    hours: ["hour", "hours"],
    minutes: ["minute", "minutes"],
    seconds: ["second", "seconds"],
  },
  storyHeading: "Waiting for you, little one",
  eventsHeading: "When and where",
  galleryHeading: "Moments",
  rsvpHeading: "Will you come?",
  rsvpDeadlinePrefix: "Please reply by",
  rsvpClosed: "Replies are closed now. Your blessings are always welcome.",
  rsvpName: "Your name",
  rsvpChoiceLegend: "Your reply",
  rsvpChoices: {
    ATTENDING: "Yes, I’ll be there",
    MAYBE: "Not sure yet",
    NOT_ATTENDING: "Sorry, I can’t come",
  },
  rsvpGuests: "How many of you are coming?",
  rsvpFewer: "One fewer guest",
  rsvpMore: "One more guest",
  rsvpPhone: "Phone (optional)",
  rsvpNote: "A blessing or a note (optional)",
  rsvpSend: "Send reply",
  rsvpSending: "Sending…",
  /** "Thank you" in Marathi and Hindi. */
  rsvpThanksMr: "धन्यवाद",
  rsvpThanks: "Thank you",
  rsvpThanksLine: {
    ATTENDING: "We’ll keep a place for you beside her.",
    MAYBE: "We hope you can come. You can change your reply any time.",
    NOT_ATTENDING: "You’ll be missed. Send your blessings all the same.",
  },
  rsvpChange: "Change reply",
  contactsHeading: "Questions? Call us",
  call: "Call",
  whatsapp: "WhatsApp",
  /** Marathi: "Do come, to give your blessings." */
  closingMr: "आशीर्वाद द्यायला नक्की या",
  closing: "Your blessings mean the world to her",
  closingSignoff: "With love",
  directions: "Directions",
  calendar: "Add to calendar",
  dressCode: "Dress",
  madeWith: "Made with WelcomeMe",
} as const;

/**
 * Milliseconds. The blessings drop one after another, the border is woven
 * row by row, then the words below fade in. godh.css reads these through
 * custom properties set on the root (timingVars), so CSS and the stage agree.
 */
export const TIMING = {
  firstDrop: 250,
  dropGap: 420,
  fall: 700,
  /** When the weave starts: the last blessing has settled. */
  weave: 250 + 5 * 420 + 640,
  weaveRow: 420,
  weaveGap: 140,
  /** When subtitle, date and place begin to fade in. */
  after: 250 + 5 * 420 + 640 + 5 * 140 + 380,
  /** When the stage settles to "open" (nothing animating after this). */
  settle: 250 + 5 * 420 + 640 + 5 * 140 + 380 + 1100,
} as const;

export function timingVars(): Record<string, string> {
  return {
    "--gd-t-first": `${TIMING.firstDrop}ms`,
    "--gd-t-gap": `${TIMING.dropGap}ms`,
    "--gd-t-fall": `${TIMING.fall}ms`,
    "--gd-t-weave": `${TIMING.weave}ms`,
    "--gd-t-row": `${TIMING.weaveRow}ms`,
    "--gd-t-rowgap": `${TIMING.weaveGap}ms`,
    "--gd-t-after": `${TIMING.after}ms`,
  };
}

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
