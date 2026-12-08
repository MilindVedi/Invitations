/**
 * Everything about the Naam template that is not the owner's content:
 * palettes (wall, pillar, plate, paint), the words the template says itself
 * and the painting's tempo. Owner content comes from InvitationContent
 * through model.ts.
 *
 * To make a variant: add a palette here and select it with
 * `content.theme.palette`.
 */

export type PlateKind = "enamel" | "wood" | "granite";
export type WallKind = "lime" | "laterite" | "plaster";

export interface NaamPalette {
  /** Boundary wall either side of the pillar (hero only). */
  wall: string;
  wallKind: WallKind;
  /** The gate pillar the plate is screwed to. */
  pillar: string;
  /** Mortar joints (laterite) or brush streaks (lime/plaster). */
  joint: string;
  /** Reading ground for the rest of the page. */
  page: string;
  /** Inputs, error fills, quiet panels. */
  pageDeep: string;
  ink: string;
  inkSoft: string;
  /** Small coloured text (times, dates, links): ≥ 4.5:1 on page. */
  accent: string;
  plateKind: PlateKind;
  plate: string;
  plateLit: string;
  /** Enamel rim / carved wood frame / polished bevel. */
  plateEdge: string;
  /** The signwriter's paint. */
  paint: string;
  /** The classic offset shade under painted letters. */
  shade: string;
  /** The chalk guide drawn on the plate before painting. */
  chalk: string;
  screw: string;
}

export const PALETTES: Record<string, NaamPalette> = {
  neela: {
    wall: "#D3DCDA",
    wallKind: "lime",
    pillar: "#E9EDE7",
    joint: "#C7D0CD",
    page: "#E9EDE7",
    pageDeep: "#DCE2DC",
    ink: "#1D2A39",
    inkSoft: "#46525F",
    accent: "#1C4A8A",
    plateKind: "enamel",
    plate: "#1C4A8A",
    plateLit: "#2C61AA",
    plateEdge: "#FBF8EF",
    paint: "#FBF8EF",
    shade: "#0D2A55",
    chalk: "rgb(255 255 255 / 0.5)",
    screw: "#B9BEC2",
  },
  lakdi: {
    wall: "#682E1E",
    wallKind: "laterite",
    pillar: "#803A27",
    joint: "#9C5940",
    page: "#6A2C1E",
    pageDeep: "#58231A",
    ink: "#F7E7D2",
    inkSoft: "#E6C6A8",
    accent: "#F1C350",
    plateKind: "wood",
    plate: "#561A1D",
    plateLit: "#6B2427",
    plateEdge: "#9A6532",
    paint: "#F1C350",
    shade: "#250A0B",
    chalk: "rgb(255 240 220 / 0.42)",
    screw: "#C9A45A",
  },
  granite: {
    wall: "#CBC7BF",
    wallKind: "plaster",
    pillar: "#E4E1DA",
    joint: "#D2CEC6",
    page: "#E4E1DA",
    pageDeep: "#D6D2CA",
    ink: "#1F1E1C",
    inkSoft: "#524E47",
    accent: "#6F5317",
    plateKind: "granite",
    plate: "#19191C",
    plateLit: "#2A2A2F",
    plateEdge: "#4A4A50",
    paint: "#D8B465",
    shade: "#000000",
    chalk: "rgb(255 255 255 / 0.38)",
    screw: "#C9A45A",
  },
};

export const DEFAULT_PALETTE = "neela";

export function paletteFor(name: string | undefined): NaamPalette {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

const svg = (body: string, w: number, h: number) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'>${body}</svg>`)}")`;

/** Lime-wash / plaster grain: alpha-only speckle, so one tile serves every palette. */
const GRAIN = svg(
  "<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 -.18'/></filter><rect width='100%' height='100%' filter='url(#n)'/>",
  220,
  220,
);

/** Polished granite: fine pale and dark crystals. */
const SPECKLE = svg(
  "<filter id='g'><feTurbulence type='fractalNoise' baseFrequency='1.1' numOctaves='2' seed='7'/><feColorMatrix values='0 0 0 0 .8  0 0 0 0 .8  0 0 0 0 .8  2.7 0 0 0 -1.67'/></filter><rect width='100%' height='100%' filter='url(#g)'/>",
  160,
  160,
);

/** Laterite blocks laid in stretcher bond, mortar in the palette's joint colour. */
function blocks(joint: string): string {
  return svg(
    `<g fill='none' stroke='${joint}' stroke-width='3'><path d='M0 1.5H180M0 61.5H180M1.5 0V60M91.5 60V120'/></g>`,
    180,
    120,
  );
}

/** CSS custom properties for a palette, set on the template root. */
export function paletteVars(p: NaamPalette): Record<string, string> {
  return {
    "--nm-wall": p.wall,
    "--nm-pillar": p.pillar,
    "--nm-joint": p.joint,
    "--nm-page": p.page,
    "--nm-page-deep": p.pageDeep,
    "--nm-ink": p.ink,
    "--nm-ink-soft": p.inkSoft,
    "--nm-accent": p.accent,
    "--nm-plate": p.plate,
    "--nm-plate-lit": p.plateLit,
    "--nm-plate-edge": p.plateEdge,
    "--nm-paint": p.paint,
    "--nm-shade": p.shade,
    "--nm-chalk": p.chalk,
    "--nm-screw": p.screw,
    "--nm-grain": GRAIN,
    "--nm-speckle": SPECKLE,
    "--nm-blocks": p.wallKind === "laterite" ? blocks(p.joint) : "none",
  };
}

/** Words the template says itself. Owner content never lives here. */
export const COPY = {
  open: "Open the invitation",
  familiesHeading: "Your hosts",
  countdownUntil: "until the",
  countdownLive: "The puja has begun. Come in.",
  countdownPast: "Thank you for blessing our home",
  countdownUnits: { days: ["day", "days"], hours: ["hour", "hours"], minutes: ["minute", "minutes"], seconds: ["second", "seconds"] },
  storyHeading: "How the house came up",
  eventsHeading: "The day",
  galleryHeading: "Around the house",
  rsvpHeading: "Will you come?",
  rsvpDeadlinePrefix: "Please reply by",
  rsvpClosed: "Replies are closed now. The gate is still open to you.",
  rsvpName: "Your name",
  rsvpChoiceLegend: "Your reply",
  rsvpChoices: {
    ATTENDING: "We’ll be there",
    MAYBE: "Not sure yet",
    NOT_ATTENDING: "Sorry, we can’t come",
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
    ATTENDING: "We’ve kept a place for you. See you at the gate.",
    MAYBE: "We hope you can make it. You can change your reply any time.",
    NOT_ATTENDING: "You’ll be missed. Thank you for letting us know.",
  },
  rsvpChange: "Change reply",
  contactsHeading: "Questions? Call us",
  call: "Call",
  whatsapp: "WhatsApp",
  /** Painted on the small closing plate. */
  closingPlate: "स्वागतम्",
  closing: "The gate will be open. Come home with us.",
  closingSignoff: "With love",
  directions: "Directions",
  calendar: "Add to calendar",
  dressCode: "Dress",
  madeWith: "Made with WelcomeMe",
} as const;

/**
 * The painting's tempo (ms). The brush travels at a constant speed in pixels,
 * so wide letters take longer; the whole name is held to NAME_MAX however long
 * it is. plate.tsx measures letters on open and turns these into per-stroke
 * delays.
 */
export const TIMING = {
  /** Brush appears and dips before the first stroke. */
  lead: 520,
  /** Pixels per ms while painting a letter. */
  letterSpeed: 0.17,
  letterMin: 110,
  letterMax: 300,
  /** Brush lifted between letters, and longer between words. */
  liftLetter: 55,
  liftWord: 150,
  /** Longest the name may take, however many letters. */
  nameMax: 3000,
  /** Long single strokes: the flourish, the owner line and the address. */
  lineSpeed: 0.75,
  lineMin: 360,
  lineMax: 600,
  motif: 520,
  /** Pause before the brush moves to a new element. */
  between: 160,
  /** After the last stroke: brush leaves, details fade in. */
  tail: 380,
} as const;

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
