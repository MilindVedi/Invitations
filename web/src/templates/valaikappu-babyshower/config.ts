/**
 * Everything about the Valaikappu template that is not the owner's content:
 * palettes (the ground, the velvet bangle roll and the three glasses), the
 * words the template says itself, and the timing of the bangles. The owner's
 * content comes from InvitationContent through model.ts.
 *
 * To make a variant: add a palette here and select it with
 * `content.theme.palette`.
 */

export interface ValaikappuPalette {
  /** The page. */
  ground: string;
  /** Bands (countdown) and form fields. */
  groundDeep: string;
  /** A faint sheen across the ground. */
  groundLit: string;
  ink: string;
  inkSoft: string;
  /** Small coloured text: times, dates, unit labels. Checked ≥ 4.5:1 on ground. */
  accent: string;
  /** Primary button. */
  button: string;
  buttonInk: string;
  /** The velvet roll the bangles slide onto, and its gilt cap. */
  velvet: string;
  velvetLit: string;
  gilt: string;
  /** The three glasses, alternating up the stack: kumkum, green, gold by default. */
  glass: [string, string, string];
}

export const PALETTES: Record<string, ValaikappuPalette> = {
  haldi: {
    ground: "#F0BC35",
    groundDeep: "#E3A823",
    groundLit: "#F7CE58",
    ink: "#3D0A10",
    inkSoft: "#5E1E17",
    accent: "#0A4627",
    button: "#8F1225",
    buttonInk: "#FFF1CC",
    velvet: "#7E1424",
    velvetLit: "#A52A35",
    gilt: "#FFE08A",
    glass: ["#C8152D", "#13793E", "#F7D35E"],
  },
  temple: {
    ground: "#2A1810",
    groundDeep: "#1D0F09",
    groundLit: "#3A2317",
    ink: "#F7E8C8",
    inkSoft: "#D9C29E",
    accent: "#EBB64E",
    button: "#E6AE3E",
    buttonInk: "#2A1810",
    velvet: "#5B1A1C",
    velvetLit: "#7D2B2B",
    gilt: "#E9B95A",
    glass: ["#D11F3A", "#22955A", "#E8B13F"],
  },
  peacock: {
    ground: "#0C3A47",
    groundDeep: "#072A34",
    groundLit: "#134B5A",
    ink: "#F4EEDB",
    inkSoft: "#BED6D3",
    accent: "#EFC25C",
    button: "#E9B640",
    buttonInk: "#082C36",
    velvet: "#1B1F4E",
    velvetLit: "#2C3270",
    gilt: "#EFC25C",
    glass: ["#DB3B80", "#2FB36E", "#E9B640"],
  },
};

export const DEFAULT_PALETTE = "haldi";

export function paletteFor(name: string | undefined): ValaikappuPalette {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

/** CSS custom properties for a palette, set on the template root. */
export function paletteVars(p: ValaikappuPalette): Record<string, string> {
  return {
    "--vk-ground": p.ground,
    "--vk-ground-deep": p.groundDeep,
    "--vk-ground-lit": p.groundLit,
    "--vk-ink": p.ink,
    "--vk-ink-soft": p.inkSoft,
    "--vk-accent": p.accent,
    "--vk-button": p.button,
    "--vk-button-ink": p.buttonInk,
    "--vk-velvet": p.velvet,
    "--vk-velvet-lit": p.velvetLit,
    "--vk-gilt": p.gilt,
    "--vk-glass-a": p.glass[0],
    "--vk-glass-b": p.glass[1],
    "--vk-glass-c": p.glass[2],
  };
}

/**
 * Words the template says itself. Owner content never lives here. Written to
 * fit a valaikappu, a seemantham, a godh bharai or a dohale jevan alike.
 */
export const COPY = {
  and: "and",
  blessing: "With blessings for the mother-to-be",
  open: "Add your bangle",
  openLabel: "Add your bangle and open the invitation",
  familiesHeading: "With love from the family",
  countdownUntil: "until the",
  countdownLive: "The celebration has begun",
  countdownPast: "Thank you for your blessings",
  countdownUnits: { days: ["day", "days"], hours: ["hour", "hours"], minutes: ["minute", "minutes"], seconds: ["second", "seconds"] },
  eventsHeading: "Come and bless her",
  storyHeading: "The story so far",
  galleryHeading: "Moments",
  rsvpHeading: "Will you be there?",
  rsvpDeadlinePrefix: "Please reply by",
  rsvpClosed: "Replies are closed now. We hope to see you there.",
  rsvpName: "Your name",
  rsvpChoiceLegend: "Your reply",
  rsvpChoices: {
    ATTENDING: "I’ll be there",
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
  rsvpThanks: "Thank you",
  rsvpThanksLine: {
    ATTENDING: "Your bangle is waiting. We’ll see you there.",
    MAYBE: "We hope you can come. You can change your reply any time.",
    NOT_ATTENDING: "You’ll be missed. Your blessings reach her all the same.",
  },
  rsvpChange: "Change reply",
  contactsHeading: "Questions? Call the family",
  call: "Call",
  whatsapp: "WhatsApp",
  closing: "Every bangle carries a blessing",
  closingLine: "Thank you for bringing yours.",
  closingSignoff: "With love",
  directions: "Directions",
  calendar: "Add to calendar",
  dressCode: "Dress",
  madeWith: "Made with WelcomeMe",
} as const;

/**
 * The stack. Bangles are dropped bottom first; the gap between drops shortens
 * as the stack fills, the way hands speed up once a rhythm is found. Times in
 * ms; the fall itself (and its bounce) is in valaikappu.css.
 */
export const BANGLES = 18;
export const FALL_MS = 560;

export function dropDelays(count = BANGLES): number[] {
  const delays: number[] = [];
  let t = 200;
  for (let i = 0; i < count; i++) {
    delays.push(Math.round(t));
    t += Math.max(90, 190 - i * 10);
  }
  return delays;
}

const DELAYS = dropDelays();
const LAST_LANDS = DELAYS[DELAYS.length - 1] + FALL_MS;

export const TIMING = {
  /** The names arrive once the last bangle has landed. */
  names: LAST_LANDS + 80,
  /** Subtitle, date, place — a soft cascade after the names. */
  after: [LAST_LANDS + 360, LAST_LANDS + 480, LAST_LANDS + 580],
  /** Everything is final; the stage stops animating. */
  settle: LAST_LANDS + 1400,
} as const;
