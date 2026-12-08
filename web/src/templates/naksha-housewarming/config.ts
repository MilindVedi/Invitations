import type { RoomKey } from "./geometry";

/**
 * Everything about the Naksha template that is not the owner's content:
 * palettes, the words the template says itself, and the drawing's pace. The
 * owner's content comes from InvitationContent through model.ts.
 *
 * To make a variant: add a palette here (and to meta.ts) and select it with
 * `content.theme.palette`.
 */

export interface NakshaPalette {
  /** The drawing sheet. */
  paper: string;
  /** A shade off the paper — form fields, the title block's header cell. */
  paperDeep: string;
  /** Grid: fine 5 mm and bold 25 mm lines. */
  gridMinor: string;
  gridMajor: string;
  /** The drawing's lines: walls, doors, furniture. */
  line: string;
  ink: string;
  inkSoft: string;
  /** Small text and marks that need to stand out and still pass contrast. */
  accent: string;
  /**
   * Floors once the plan becomes a home. Each passes 4.5:1 against `ink`, so
   * the room labels read on paper and on colour alike.
   */
  rooms: Record<RoomKey, string>;
  rug: string;
  rugLine: string;
  leaf: string;
  flame: string;
  bedspread: string;
}

export const PALETTES: Record<string, NakshaPalette> = {
  blueprint: {
    paper: "#1D466D",
    paperDeep: "#183C5E",
    gridMinor: "rgb(220 236 250 / 0.07)",
    gridMajor: "rgb(220 236 250 / 0.15)",
    line: "#EEF4F9",
    ink: "#F3F7FA",
    inkSoft: "#BCD0E2",
    accent: "#F4C46A",
    rooms: {
      foyer: "#8A5A30",
      pooja: "#B0501E",
      living: "#A9532F",
      kitchen: "#8E6418",
      bed: "#93596A",
      bath: "#2F7672",
      balcony: "#4C7A3A",
    },
    rug: "#6E2C22",
    rugLine: "#F4C46A",
    leaf: "#7DBA62",
    flame: "#FFC24A",
    bedspread: "#C9785C",
  },
  tracing: {
    paper: "#E6E9E3",
    paperDeep: "#DADED6",
    gridMinor: "rgb(46 58 70 / 0.06)",
    gridMajor: "rgb(46 58 70 / 0.12)",
    line: "#2E3740",
    ink: "#222A31",
    inkSoft: "#4F5960",
    accent: "#8A3A1E",
    rooms: {
      foyer: "#E0C197",
      pooja: "#F0A56A",
      living: "#EBB596",
      kitchen: "#EFCF86",
      bed: "#EDC2B6",
      bath: "#B5D6D0",
      balcony: "#B6CF9B",
    },
    rug: "#C55F3C",
    rugLine: "#F6E3C8",
    leaf: "#5E8B44",
    flame: "#E8890C",
    bedspread: "#D98F78",
  },
  mitti: {
    paper: "#8A3A24",
    paperDeep: "#7A321F",
    gridMinor: "rgb(255 228 205 / 0.07)",
    gridMajor: "rgb(255 228 205 / 0.15)",
    line: "#FBEADB",
    ink: "#FBEADB",
    inkSoft: "#F0CDB4",
    accent: "#FFD68A",
    rooms: {
      foyer: "#6A3F2A",
      pooja: "#6E4A1A",
      living: "#4E5E36",
      kitchen: "#3D4F6B",
      bed: "#5B3A55",
      bath: "#2E5A5A",
      balcony: "#3F6234",
    },
    rug: "#2D3A1E",
    rugLine: "#FFD68A",
    leaf: "#9CC27A",
    flame: "#FFC24A",
    bedspread: "#7E5272",
  },
};

export const DEFAULT_PALETTE = "blueprint";

export function paletteFor(name: string | undefined): NakshaPalette {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

/** CSS custom properties for a palette, set on the template root. */
export function paletteVars(p: NakshaPalette): Record<string, string> {
  const vars: Record<string, string> = {
    "--nk-paper": p.paper,
    "--nk-paper-deep": p.paperDeep,
    "--nk-grid-minor": p.gridMinor,
    "--nk-grid-major": p.gridMajor,
    "--nk-line": p.line,
    "--nk-ink": p.ink,
    "--nk-ink-soft": p.inkSoft,
    "--nk-accent": p.accent,
    "--nk-rug": p.rug,
    "--nk-rug-line": p.rugLine,
    "--nk-leaf": p.leaf,
    "--nk-flame": p.flame,
    "--nk-bedspread": p.bedspread,
  };
  for (const [room, colour] of Object.entries(p.rooms)) vars[`--nk-room-${room}`] = colour;
  return vars;
}

/** Room names as lettered on the plan. */
export const ROOM_LABELS: Record<RoomKey, string> = {
  foyer: "Entry",
  pooja: "Pooja",
  living: "Living & dining",
  kitchen: "Kitchen",
  bed: "Bedroom",
  bath: "Bath",
  balcony: "Balcony",
};

/** Words the template says itself. Owner content never lives here. */
export const COPY = {
  open: "Open the invitation",
  planLabel: "A floor plan of the new home drawing itself, its rooms filling with colour",
  blockFor: "The new home of",
  blockWhat: "Occasion",
  blockWhen: "Date",
  blockWhere: "Site",
  blockFoot: "Not to scale. Drawn with love.",
  north: "N",
  hostsHeading: "With love from",
  countdownUntil: "until",
  countdownLive: "We are celebrating right now",
  countdownPast: "Thank you for coming home with us",
  countdownUnits: { days: ["day", "days"], hours: ["hour", "hours"], minutes: ["minute", "minutes"], seconds: ["second", "seconds"] },
  eventsHeading: "When and where",
  storyHeading: "How we got here",
  galleryHeading: "Around the house",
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
  rsvpNote: "A note for the family (optional)",
  rsvpSend: "Send reply",
  rsvpSending: "Sending…",
  rsvpThanks: "Thank you",
  rsvpThanksLine: {
    ATTENDING: "We’ve kept a place for you. See you at the new home.",
    MAYBE: "We hope you can make it. You can change your reply any time.",
    NOT_ATTENDING: "You’ll be missed. Thank you for letting us know.",
  },
  rsvpChange: "Change reply",
  contactsHeading: "Questions? Call us",
  call: "Call",
  whatsapp: "WhatsApp",
  closing: "The plan is drawn. Now it needs you in it.",
  closingSignoff: "With love",
  directions: "Directions",
  calendar: "Add to calendar",
  dressCode: "Dress",
  made: "Made with WelcomeMe",
} as const;

/** Milliseconds. The drawing's own timeline is in plan.ts (seconds) and scaled by --nk-pace in naksha.css. */
export const TIMING = {
  /** From "open" to the final, still drawing: the lettering's end plus a breath. */
  settle: 5600,
} as const;

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
