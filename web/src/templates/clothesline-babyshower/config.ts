/**
 * Everything about the Aangan template that is not the owner's content:
 * palettes (the sky, the whitewashed wall, and the cotton of each little
 * garment), the words the template says itself, and the pegging rhythm.
 *
 * To make a variant: add a palette here (and to meta.ts) and select it with
 * `content.theme.palette`.
 */

export type Motif = "dots" | "buti" | "stripe" | "plain";

/** One piece of cotton: its colour, its block print, the piping and hem stitch, and the colour names are printed in. */
export interface Fabric {
  fill: string;
  print: string;
  motif: Motif;
  trim: string;
  text: string;
}

export type GarmentKind = "jhabla" | "kurta" | "langot" | "topi" | "booties";

export interface AanganPalette {
  /** Hero sky, top to the horizon, and the sun's warmth in the corner. */
  skyTop: string;
  skyLow: string;
  sun: string;
  /** The terrace wall the rest of the page is written on. */
  wall: string;
  wallShade: string;
  ink: string;
  inkSoft: string;
  /** Small coloured text on the wall (passes 4.5:1 there). */
  accent: string;
  /** Text that sits on the sky (the subtitle, the open button) — checked against skyLow. */
  skyInk: string;
  /** Cotton rope and wooden pegs. */
  rope: string;
  ropeDark: string;
  wood: string;
  woodDark: string;
  /** Cloth tags (date, events) and the ink printed on them. */
  tag: string;
  tagInk: string;
  tagSoft: string;
  /** The lime-wash: grain tint and how strong it is. */
  grain: { rgb: [number, number, number]; alpha: number };
  fabrics: Record<GarmentKind, Fabric>;
}

export const PALETTES: Record<string, AanganPalette> = {
  /** Lime-washed parapet under a clear winter sky. */
  chuna: {
    skyTop: "#9CC8E3",
    skyLow: "#E1F0F6",
    sun: "rgb(255 244 210 / 0.85)",
    wall: "#F3F3EE",
    wallShade: "#E3E5DE",
    ink: "#1E2A31",
    inkSoft: "#4B5961",
    accent: "#22597A",
    skyInk: "#1E3A4C",
    rope: "#CDB78C",
    ropeDark: "#8D7449",
    wood: "#D2A46A",
    woodDark: "#8E6534",
    tag: "#FFFEF8",
    tagInk: "#1E2A31",
    tagSoft: "#4F5A60",
    grain: { rgb: [0.3, 0.33, 0.33], alpha: 0.05 },
    fabrics: {
      jhabla: { fill: "#F2BE45", print: "#FFF3CF", motif: "dots", trim: "#C9862A", text: "#3B2306" },
      kurta: { fill: "#8CC4AE", print: "#F4FBF7", motif: "buti", trim: "#3F7F69", text: "#10302A" },
      langot: { fill: "#FCFBF6", print: "#E9E4D6", motif: "plain", trim: "#D2553C", text: "#B5402A" },
      topi: { fill: "#EC9A88", print: "#FFE6DE", motif: "dots", trim: "#B8604F", text: "#3D1810" },
      booties: { fill: "#FCFBF6", print: "#CFE3EE", motif: "plain", trim: "#3E7FA6", text: "#1F4F6E" },
    },
  },
  /** Mustard walls in the hot hush after lunch. */
  dopahar: {
    skyTop: "#EDBE57",
    skyLow: "#F8E3A9",
    sun: "rgb(255 250 230 / 0.8)",
    wall: "#E4AE46",
    wallShade: "#D69D35",
    ink: "#2B1A08",
    inkSoft: "#53340F",
    accent: "#74240E",
    skyInk: "#3A2108",
    rope: "#F4E6C4",
    ropeDark: "#9C7A3E",
    wood: "#B98048",
    woodDark: "#6E4520",
    tag: "#FFF8E8",
    tagInk: "#2B1A08",
    tagSoft: "#5E4220",
    grain: { rgb: [0.4, 0.25, 0.05], alpha: 0.07 },
    fabrics: {
      jhabla: { fill: "#FBF5E8", print: "#E6A2BB", motif: "buti", trim: "#C2306A", text: "#8A1D47" },
      kurta: { fill: "#C2306A", print: "#E77FA3", motif: "dots", trim: "#8E1C4A", text: "#FFF7EE" },
      langot: { fill: "#2E4677", print: "#3E5A92", motif: "stripe", trim: "#1C2D52", text: "#FBF5E8" },
      topi: { fill: "#6E9B4A", print: "#A9CB8A", motif: "dots", trim: "#4A6F2E", text: "#FBF5E8" },
      booties: { fill: "#FBF5E8", print: "#F2D7E1", motif: "plain", trim: "#C2306A", text: "#8A1D47" },
    },
  },
  /** Hand-printed indigo from Bagru, resist flowers in white. */
  dabu: {
    skyTop: "#1C2849",
    skyLow: "#33467A",
    sun: "rgb(130 160 225 / 0.32)",
    wall: "#1B2647",
    wallShade: "#243259",
    ink: "#F2ECDD",
    inkSoft: "#C3C6D6",
    accent: "#EDB866",
    skyInk: "#F2ECDD",
    rope: "#D8C7A0",
    ropeDark: "#8F7A52",
    wood: "#C99A62",
    woodDark: "#7A5530",
    tag: "#F2ECDD",
    tagInk: "#1B2647",
    tagSoft: "#3E4A6E",
    grain: { rgb: [0.85, 0.85, 0.95], alpha: 0.035 },
    fabrics: {
      jhabla: { fill: "#5470B4", print: "#DCE3F5", motif: "buti", trim: "#2C3F78", text: "#FFFFFF" },
      kurta: { fill: "#EFE8D6", print: "#3B5596", motif: "buti", trim: "#2E4677", text: "#1E2C55" },
      langot: { fill: "#A93E2B", print: "#C45A43", motif: "dots", trim: "#7A2516", text: "#F8ECD6" },
      topi: { fill: "#EFE8D6", print: "#B14A35", motif: "dots", trim: "#A93E2B", text: "#1E2C55" },
      booties: { fill: "#D9A441", print: "#E8C27A", motif: "plain", trim: "#1E2C55", text: "#1E2C55" },
    },
  },
};

export const DEFAULT_PALETTE = "chuna";

export function paletteFor(name: string | undefined): AanganPalette {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

/** Fine fractal noise, tinted per palette — the chalky unevenness of lime-wash. */
function grain({ rgb: [r, g, b], alpha }: AanganPalette["grain"]): string {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} 0 0 0 ${alpha * 9} -${alpha * 4}'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>`;
  return `url("data:image/svg+xml,${svg.replace(/</g, "%3C").replace(/>/g, "%3E").replace(/"/g, "'")}")`;
}

/** CSS custom properties for a palette, set on the template root. */
export function paletteVars(p: AanganPalette): Record<string, string> {
  return {
    "--cl-sky-top": p.skyTop,
    "--cl-sky-low": p.skyLow,
    "--cl-sun": p.sun,
    "--cl-wall": p.wall,
    "--cl-wall-shade": p.wallShade,
    "--cl-ink": p.ink,
    "--cl-ink-soft": p.inkSoft,
    "--cl-accent": p.accent,
    "--cl-sky-ink": p.skyInk,
    "--cl-rope": p.rope,
    "--cl-rope-dark": p.ropeDark,
    "--cl-wood": p.wood,
    "--cl-wood-dark": p.woodDark,
    "--cl-tag": p.tag,
    "--cl-tag-ink": p.tagInk,
    "--cl-tag-soft": p.tagSoft,
    "--cl-grain": grain(p.grain),
  };
}

/** Words the template says itself. Owner content never lives here. */
export const COPY = {
  and: "and",
  open: "Open the invitation",
  familiesHeading: "With love from the grandparents-to-be",
  countdownUntil: "until the",
  countdownLive: "The celebration has begun",
  countdownPast: "Thank you for blessing the little one",
  countdownUnits: { days: ["day", "days"], hours: ["hour", "hours"], minutes: ["minute", "minutes"], seconds: ["second", "seconds"] },
  storyHeading: "How we got here",
  eventsHeading: "When and where",
  galleryHeading: "Moments",
  rsvpHeading: "Will you come?",
  rsvpDeadlinePrefix: "Please reply by",
  rsvpClosed: "Replies are closed now. We hope to see you there.",
  rsvpName: "Your name",
  rsvpChoiceLegend: "Your reply",
  rsvpChoices: {
    ATTENDING: "Yes, I’ll be there",
    MAYBE: "Not sure yet",
    NOT_ATTENDING: "Sorry, I can’t make it",
  },
  rsvpGuests: "How many of you are coming?",
  rsvpFewer: "One fewer guest",
  rsvpMore: "One more guest",
  rsvpPhone: "Phone (optional)",
  rsvpNote: "A blessing for the little one (optional)",
  rsvpSend: "Send reply",
  rsvpSending: "Sending…",
  rsvpThanks: "Thank you",
  rsvpThanksLine: {
    ATTENDING: "We’ll keep a spot in the shade for you.",
    MAYBE: "We hope you can make it. You can change your reply any time.",
    NOT_ATTENDING: "You’ll be missed. Thank you for letting us know.",
  },
  rsvpChange: "Change reply",
  contactsHeading: "Questions? Call us",
  call: "Call",
  whatsapp: "WhatsApp",
  closing: "Come with your blessings. We’ll keep a spot in the shade for you.",
  closingSignoff: "With love",
  directions: "Directions",
  calendar: "Add to calendar",
  dressCode: "Wear",
  madeWith: "Made with WelcomeMe",
} as const;

/** Milliseconds. */
export const TIMING = {
  /** Between one garment being pegged and the next. */
  step: 430,
  /** Before the first garment, once the guest taps open. */
  lead: 150,
  /** After the last garment lands, before the page is called settled (the breeze starts). */
  settle: 1600,
} as const;

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
