/**
 * Everything about the Ubaal template that is not the owner's content:
 * palettes, the words the template says itself, and the boil's timing. The
 * owner's content comes from InvitationContent through model.ts.
 *
 * To make a variant: add a palette here (and to meta.ts) and select it with
 * `content.theme.palette`.
 */

export interface UbaalPalette {
  /** Lime-washed kitchen wall: the page. */
  wall: string;
  /** A shade deeper — quiet fills, the error note. */
  wallDeep: string;
  /** The tiled dado behind the stove, its grout and the trim tile on top. */
  tile: string;
  grout: string;
  trim: string;
  /** The kitchen platform: front edge and top surface. */
  counter: string;
  counterTop: string;
  /** The stove body. */
  stove: string;
  ink: string;
  inkSoft: string;
  /** Small text that should read as "metal" and still pass contrast on the wall. */
  accent: string;
  /** The patila: body, highlight, shadow. */
  metal: string;
  metalLit: string;
  metalDeep: string;
  milk: string;
  milkShade: string;
  steam: string;
  /** The warm light the flame throws on the wall. */
  glow: string;
  grain: { rgb: [number, number, number]; alpha: number };
}

export const PALETTES: Record<string, UbaalPalette> = {
  pital: {
    wall: "#ECEAE3",
    wallDeep: "#E1DED5",
    tile: "#DCE1E0",
    grout: "rgb(84 96 100 / 0.26)",
    trim: "#A9B2B4",
    counter: "#34383A",
    counterTop: "#555B5F",
    stove: "#2E3133",
    ink: "#24231F",
    inkSoft: "#5E5B52",
    accent: "#855A14",
    metal: "#C3923A",
    metalLit: "#F0D48E",
    metalDeep: "#7E5A1C",
    milk: "#FFFDF8",
    milkShade: "#D9D3C4",
    steam: "rgb(110 116 116 / 0.34)",
    glow: "rgb(255 176 80 / 0.34)",
    grain: { rgb: [0.3, 0.3, 0.28], alpha: 0.05 },
  },
  tamba: {
    wall: "#EBD5BF",
    wallDeep: "#E0C6AC",
    tile: "#B9603F",
    grout: "rgb(240 222 202 / 0.6)",
    trim: "#8E4428",
    counter: "#4A2A1E",
    counterTop: "#6E402D",
    stove: "#2F2622",
    ink: "#33190F",
    inkSoft: "#6A4535",
    accent: "#8A3519",
    metal: "#BE6B3E",
    metalLit: "#F3BC93",
    metalDeep: "#763719",
    milk: "#FFFBF4",
    milkShade: "#E2D0BD",
    steam: "rgb(120 78 58 / 0.3)",
    glow: "rgb(255 158 70 / 0.34)",
    grain: { rgb: [0.4, 0.25, 0.16], alpha: 0.06 },
  },
  raat: {
    wall: "#1C2226",
    wallDeep: "#262D32",
    tile: "#22323A",
    grout: "rgb(0 0 0 / 0.38)",
    trim: "#3A4A51",
    counter: "#0E1112",
    counterTop: "#2B3135",
    stove: "#121516",
    ink: "#EEE7D9",
    inkSoft: "#A9B0AE",
    accent: "#E2B564",
    metal: "#C9994A",
    metalLit: "#F5DA9E",
    metalDeep: "#6E4E1C",
    milk: "#F8F3E8",
    milkShade: "#CBC2AF",
    steam: "rgb(255 248 236 / 0.22)",
    glow: "rgb(255 168 70 / 0.42)",
    grain: { rgb: [0.95, 0.9, 0.8], alpha: 0.03 },
  },
};

export const DEFAULT_PALETTE = "pital";

export function paletteFor(name: string | undefined): UbaalPalette {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

/** Fine noise, tinted per palette — the unevenness of a lime-washed wall. */
function grain({ rgb: [r, g, b], alpha }: UbaalPalette["grain"]): string {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.7' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} 0 0 0 ${alpha * 9} -${alpha * 4}'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>`;
  return `url("data:image/svg+xml,${svg.replace(/</g, "%3C").replace(/>/g, "%3E").replace(/"/g, "'")}")`;
}

/** CSS custom properties for a palette, set on the template root. */
export function paletteVars(p: UbaalPalette): Record<string, string> {
  return {
    "--ub-wall": p.wall,
    "--ub-wall-deep": p.wallDeep,
    "--ub-tile": p.tile,
    "--ub-grout": p.grout,
    "--ub-trim": p.trim,
    "--ub-counter": p.counter,
    "--ub-counter-top": p.counterTop,
    "--ub-stove": p.stove,
    "--ub-ink": p.ink,
    "--ub-ink-soft": p.inkSoft,
    "--ub-accent": p.accent,
    "--ub-metal": p.metal,
    "--ub-metal-lit": p.metalLit,
    "--ub-metal-deep": p.metalDeep,
    "--ub-milk": p.milk,
    "--ub-milk-shade": p.milkShade,
    "--ub-steam": p.steam,
    "--ub-glow": p.glow,
    "--ub-grain": grain(p.grain),
  };
}

/**
 * Words the template says itself. Owner content never lives here. Nothing names
 * a particular ceremony, so it reads right for a griha pravesh, a
 * gruhapravesam, a vastu shanti or a plain housewarming.
 */
export const COPY = {
  and: "and",
  open: "Boil the milk",
  openHint: "For a new home, the first milk is boiled until it overflows.",
  familiesHeading: "Your hosts",
  countdownUntil: "until the",
  countdownLive: "The doors are open",
  countdownPast: "Thank you for coming home with us",
  countdownUnits: { days: ["day", "days"], hours: ["hour", "hours"], minutes: ["minute", "minutes"], seconds: ["second", "seconds"] },
  storyHeading: "How we got here",
  eventsHeading: "The day",
  galleryHeading: "The new place",
  rsvpHeading: "Will you come?",
  rsvpDeadlinePrefix: "Please reply by",
  rsvpClosed: "Replies are closed now. We hope to see you there.",
  rsvpName: "Your name",
  rsvpChoiceLegend: "Your reply",
  rsvpChoices: {
    ATTENDING: "Yes, we’ll be there",
    MAYBE: "Not sure yet",
    NOT_ATTENDING: "Sorry, we can’t make it",
  },
  rsvpGuests: "How many of you are coming?",
  rsvpFewer: "One fewer guest",
  rsvpMore: "One more guest",
  rsvpPhone: "Phone (optional)",
  rsvpNote: "A note for the family (optional)",
  rsvpSend: "Send reply",
  rsvpSending: "Sending…",
  rsvpThanks: "Thank you",
  rsvpThanksLine: {
    ATTENDING: "We’ll keep the chai on. See you at the new place.",
    MAYBE: "We hope you can make it. You can change your reply any time.",
    NOT_ATTENDING: "You’ll be missed. Come by for chai another day.",
  },
  rsvpChange: "Change reply",
  contactsHeading: "Questions? Call us",
  call: "Call",
  whatsapp: "WhatsApp",
  closing: "May this home always overflow",
  closingSignoff: "With love",
  directions: "Directions",
  calendar: "Add to calendar",
  dressCode: "Dress",
  madeWith: "Made with WelcomeMe",
} as const;

/** Milliseconds. The boil's own choreography lives in ubaal.css; this is when it is over. */
export const TIMING = {
  settle: 5200,
} as const;

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
