/**
 * Everything about the Banyan template that is not the owner's content:
 * palettes (page and wood), the words the template says itself, and motion
 * timing. The owner's content comes from InvitationContent through model.ts.
 *
 * To make a variant: add a palette here and select it with
 * `content.theme.palette`.
 */

/** The cut face of the trunk. Heartwood is the old dark core; sapwood the pale young band under the bark. */
export interface Wood {
  /** The carved disc at the centre. */
  heart: string;
  /** Earlywood (the wide, pale part of a year) in heartwood, two tones that alternate unevenly. */
  early: [string, string];
  /** Latewood: the thin dark line that ends a year. */
  late: string;
  /** The same two in the sapwood, the outer fifth of the rings. */
  sap: string;
  sapLate: string;
  bark: string;
  /** The bark's outer edge — keeps pale birch bark visible on a pale page. */
  barkEdge: string;
  /** Fissures (dark bark) or lenticels (birch). */
  barkMark: string;
  /** "radial" fissures for teak and sheesham; "tangential" dashes for birch. */
  barkMarks: "radial" | "tangential";
  /** The cambium — the thin living line between bark and wood. */
  cambium: string;
  /** Carving: the cut floor, the lit lower lip and the shadowed upper lip. */
  cut: string;
  cutLit: string;
  cutShade: string;
  /** Drying checks (cracks) running in from the bark. */
  check: string;
}

export interface BanyanPalette {
  page: string;
  /** A deeper band for the countdown and the gallery mount. */
  pageDeep: string;
  /** Pressed-leaf cards: herbarium sheet. */
  sheet: string;
  ink: string;
  inkSoft: string;
  /** Leaf green — small labels, the leaves, focus. Checked ≥ 4.5:1 on page and sheet. */
  leaf: string;
  /** Pale midrib and veins on the pressed leaves. */
  vein: string;
  /** Hairlines: card edges, rules, the aerial roots. */
  line: string;
  /** Text on the leaf-green primary button. */
  onLeaf: string;
  wood: Wood;
}

export const PALETTES: Record<string, BanyanPalette> = {
  teak: {
    page: "#EFE5D2",
    pageDeep: "#E4D5BA",
    sheet: "#F7F0E2",
    ink: "#32221A",
    inkSoft: "#5E4A3B",
    leaf: "#3F5E24",
    vein: "#C9D49A",
    line: "#B79B78",
    onLeaf: "#F7F0E2",
    wood: {
      heart: "#A8723F",
      early: ["#C99459", "#BF8850"],
      late: "#8A5426",
      sap: "#DDB27A",
      sapLate: "#B98349",
      bark: "#4A3121",
      barkEdge: "#3A2618",
      barkMark: "#2C1C12",
      barkMarks: "radial",
      cambium: "#E9C994",
      cut: "#6E431D",
      cutLit: "#E7C08A",
      cutShade: "#3E250F",
      check: "#4E2F16",
    },
  },
  sheesham: {
    page: "#28190F",
    pageDeep: "#201309",
    sheet: "#33231A",
    ink: "#F2E4CE",
    inkSoft: "#CDB79C",
    leaf: "#B4CB8A",
    vein: "#E3EBC9",
    line: "#6E5442",
    onLeaf: "#1E2A12",
    wood: {
      heart: "#6A3720",
      early: ["#8B4B2C", "#804428"],
      late: "#4A2312",
      sap: "#B98654",
      sapLate: "#8E5C35",
      bark: "#120B07",
      barkEdge: "#4E3828",
      barkMark: "#4A3424",
      barkMarks: "radial",
      cambium: "#D9AE78",
      cut: "#3A1C0E",
      cutLit: "#C08A5C",
      cutShade: "#1C0D05",
      check: "#2A140A",
    },
  },
  birch: {
    page: "#ECEEE4",
    pageDeep: "#DFE4D3",
    sheet: "#F7F8F2",
    ink: "#212E1B",
    inkSoft: "#4A5741",
    leaf: "#405E28",
    vein: "#D3DFB4",
    line: "#A9B39A",
    onLeaf: "#F7F8F2",
    wood: {
      heart: "#CDAF7D",
      early: ["#E6D1A6", "#DFC899"],
      late: "#B39060",
      sap: "#F0E2C3",
      sapLate: "#CDB283",
      bark: "#F4F2EA",
      barkEdge: "#A8A291",
      barkMark: "#34322C",
      barkMarks: "tangential",
      cambium: "#C8B58F",
      cut: "#8E6C3E",
      cutLit: "#F6E7C8",
      cutShade: "#5A4122",
      check: "#9A7A4C",
    },
  },
};

export const DEFAULT_PALETTE = "teak";

export function paletteFor(name: string | undefined): BanyanPalette {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

/** CSS custom properties for a palette, set on the template root. */
export function paletteVars(p: BanyanPalette): Record<string, string> {
  return {
    "--by-page": p.page,
    "--by-page-deep": p.pageDeep,
    "--by-sheet": p.sheet,
    "--by-ink": p.ink,
    "--by-ink-soft": p.inkSoft,
    "--by-leaf": p.leaf,
    "--by-vein": p.vein,
    "--by-line": p.line,
    "--by-on-leaf": p.onLeaf,
    "--by-bark": p.wood.bark,
    "--by-heart": p.wood.heart,
  };
}

/** Words the template says itself. Owner content never lives here. */
export const COPY = {
  and: "and",
  open: "Open the invitation",
  /** "40 rings, one for every year" — shown only when the years come from the owner's own words. */
  ringsLine: (words: string) => `${words} rings, one for every year`,
  hostsHeading: "Hosted with love by",
  countdownUntil: "until the",
  countdownLive: "We are gathering now",
  countdownPast: "Thank you for coming",
  countdownUnits: { days: ["day", "days"], hours: ["hour", "hours"], minutes: ["minute", "minutes"], seconds: ["second", "seconds"] },
  storyHeading: "How the tree grew",
  eventsHeading: "Where we gather",
  galleryHeading: "From the family album",
  rsvpHeading: "Will you join us?",
  rsvpDeadlinePrefix: "Please reply by",
  rsvpClosed: "Replies are closed now. We hope to see you there.",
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
  rsvpNote: "A note for the couple (optional)",
  rsvpSend: "Send reply",
  rsvpSending: "Sending…",
  rsvpThanks: "Thank you",
  rsvpThanksLine: {
    ATTENDING: "Your place at the table is saved.",
    MAYBE: "We hope you can make it. You can change your reply any time.",
    NOT_ATTENDING: "You’ll be missed. Thank you for letting us know.",
  },
  rsvpChange: "Change reply",
  contactsHeading: "Questions? Call us",
  call: "Call",
  whatsapp: "WhatsApp",
  closing: "Come and sit in the shade with us.",
  closingSignoff: "With love",
  directions: "Directions",
  calendar: "Add to calendar",
  dressCode: "Dress",
  madeWith: "Made with WelcomeMe",
} as const;

/**
 * Motion, in ms. The rings grow across `grow` whatever their number (a
 * fortieth anniversary and a fifth take the same time), each ring easing out
 * over `ring`; the bark closes round them, then the names arrive.
 */
export const TIMING = {
  grow: 2100,
  ring: 760,
  bark: 2250,
  names: 2650,
  /** When the hero is final and nothing animates any more. */
  settle: 3900,
} as const;

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
