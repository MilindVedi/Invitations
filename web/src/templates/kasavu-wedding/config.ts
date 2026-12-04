/**
 * Everything about the Kasavu template that is not the owner's content:
 * palettes, the words the template says itself, and the weave's timing. The
 * owner's content comes from InvitationContent through model.ts.
 *
 * To make a variant: add a palette here (and to meta.ts) and select it with
 * `content.theme.palette`.
 */

export interface KasavuPalette {
  /** The cloth: unbleached handloom cotton (or charcoal for the evening). */
  cloth: string;
  /** A shade deeper — form fields, quiet fills. */
  clothDeep: string;
  ink: string;
  inkSoft: string;
  /** Small text that needs to read as "gold" and still pass contrast. */
  accent: string;
  /** The zari: body, highlight and shadow of the metallic thread. */
  gold: string;
  goldLit: string;
  goldDeep: string;
  /** The fine line woven beside the broad zari band (gold, or temple green for Pacha). */
  companion: string;
  /** Warp/weft and slub tints for the handloom texture, and the grain colour. */
  weave: string;
  slub: string;
  grain: { rgb: [number, number, number]; alpha: number };
}

export const PALETTES: Record<string, KasavuPalette> = {
  kasavu: {
    cloth: "#F1ECDF",
    clothDeep: "#E7E0CE",
    ink: "#2B2620",
    inkSoft: "#675E51",
    accent: "#85621F",
    gold: "#B68C3E",
    goldLit: "#E2C47C",
    goldDeep: "#8A6727",
    companion: "#B68C3E",
    weave: "rgb(92 72 40 / 0.028)",
    slub: "rgb(92 72 40 / 0.03)",
    grain: { rgb: [0.36, 0.29, 0.18], alpha: 0.06 },
  },
  pacha: {
    cloth: "#F0EDE2",
    clothDeep: "#E4E2D3",
    ink: "#22302A",
    inkSoft: "#56645A",
    accent: "#1E5B40",
    gold: "#B68C3E",
    goldLit: "#E2C47C",
    goldDeep: "#8A6727",
    companion: "#1E5B40",
    weave: "rgb(60 76 60 / 0.028)",
    slub: "rgb(60 76 60 / 0.03)",
    grain: { rgb: [0.25, 0.3, 0.22], alpha: 0.06 },
  },
  sandhya: {
    cloth: "#262422",
    clothDeep: "#302D2A",
    ink: "#F1E9D8",
    inkSoft: "#B9AF9C",
    accent: "#E0BD72",
    gold: "#CFA75A",
    goldLit: "#EDD08A",
    goldDeep: "#9C7834",
    companion: "#CFA75A",
    weave: "rgb(255 240 210 / 0.022)",
    slub: "rgb(255 240 210 / 0.028)",
    grain: { rgb: [0.95, 0.9, 0.8], alpha: 0.03 },
  },
};

export const DEFAULT_PALETTE = "kasavu";

export function paletteFor(name: string | undefined): KasavuPalette {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

/** Fine fractal noise, tinted per palette — the slight unevenness of handspun yarn. */
function grain({ rgb: [r, g, b], alpha }: KasavuPalette["grain"]): string {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} 0 0 0 ${alpha * 9} -${alpha * 4}'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>`;
  return `url("data:image/svg+xml,${svg.replace(/</g, "%3C").replace(/>/g, "%3E").replace(/"/g, "'")}")`;
}

/** CSS custom properties for a palette, set on the template root. */
export function paletteVars(p: KasavuPalette): Record<string, string> {
  return {
    "--ks-cloth": p.cloth,
    "--ks-cloth-deep": p.clothDeep,
    "--ks-ink": p.ink,
    "--ks-ink-soft": p.inkSoft,
    "--ks-accent": p.accent,
    "--ks-gold": p.gold,
    "--ks-gold-lit": p.goldLit,
    "--ks-gold-deep": p.goldDeep,
    "--ks-companion": p.companion,
    "--ks-warp": p.weave,
    "--ks-slub": p.slub,
    "--ks-grain": grain(p.grain),
  };
}

/** Words the template says itself. Owner content never lives here. */
export const COPY = {
  and: "and",
  open: "Open the invitation",
  familiesHeading: "With the blessings of our families",
  countdownUntil: "until the",
  countdownLive: "The celebrations have begun",
  countdownPast: "Thank you for celebrating with us",
  countdownUnits: { days: ["day", "days"], hours: ["hour", "hours"], minutes: ["minute", "minutes"], seconds: ["second", "seconds"] },
  storyHeading: "How we got here",
  eventsHeading: "The celebrations",
  galleryHeading: "Moments",
  rsvpHeading: "Will you join us?",
  rsvpDeadlinePrefix: "Please reply by",
  rsvpClosed: "Replies are closed now. We hope to see you there.",
  rsvpName: "Your name",
  rsvpChoiceLegend: "Your reply",
  rsvpChoices: {
    ATTENDING: "Joyfully, yes",
    MAYBE: "Not sure yet",
    NOT_ATTENDING: "Sorry, I can’t make it",
  },
  rsvpGuests: "How many of you are coming?",
  rsvpFewer: "One fewer guest",
  rsvpMore: "One more guest",
  rsvpPhone: "Phone (optional)",
  rsvpNote: "A note for the couple (optional)",
  rsvpSend: "Send reply",
  rsvpSending: "Sending…",
  /** "Thank you" in Malayalam. */
  rsvpThanksMl: "നന്ദി",
  rsvpThanks: "Thank you",
  rsvpThanksLine: {
    ATTENDING: "Your place is kept. We’ll see you there.",
    MAYBE: "We hope you can make it. You can change your reply any time.",
    NOT_ATTENDING: "You’ll be missed. Thank you for letting us know.",
  },
  rsvpChange: "Change reply",
  contactsHeading: "Questions? Call us",
  call: "Call",
  whatsapp: "WhatsApp",
  /** "Swagatham" — welcome, in Malayalam. */
  closingMl: "സ്വാഗതം",
  closing: "We can’t wait to welcome you",
  closingSignoff: "With love",
  directions: "Directions",
  calendar: "Add to calendar",
  dressCode: "Dress",
  madeWith: "Made with WelcomeMe",
} as const;

/** Milliseconds. The weave's own pacing lives in kasavu.css (--ks-weave) so CSS can scale it. */
export const TIMING = {
  /** How long after "open" the stage settles to "open" (the weave's longest leg plus the last fade). */
  settle: 2900,
} as const;

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
