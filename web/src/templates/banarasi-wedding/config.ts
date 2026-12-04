/**
 * Everything about the Banarasi template that is not the owner's content:
 * palettes (silk ground, zari and the one meenakari inlay colour), the words
 * the template says itself, and the timing of the weave. The owner's content
 * comes from InvitationContent through model.ts.
 *
 * To make a variant: add a palette here and select it with
 * `content.theme.palette`.
 */

export interface BanarasiPalette {
  /** The silk ground. */
  silk: string;
  /** Denser weave: bands, pages, inputs. */
  silkDeep: string;
  /** Where the silk catches light. */
  silkLit: string;
  /** Zari — the metallic thread (gold or silver). */
  zari: string;
  zariLit: string;
  zariDeep: string;
  /** Meenakari: the one coloured silk inlaid in the zari motifs. */
  meena: string;
  ink: string;
  inkSoft: string;
}

export const PALETTES: Record<string, BanarasiPalette> = {
  lal: {
    silk: "#7A0E1D",
    silkDeep: "#54070F",
    silkLit: "#97202F",
    zari: "#E2B65A",
    zariLit: "#FBE6A6",
    zariDeep: "#A37425",
    meena: "#2F7A58",
    ink: "#FBEBD4",
    inkSoft: "#EBC9A9",
  },
  pyaazi: {
    silk: "#7E3048",
    silkDeep: "#5A1E31",
    silkLit: "#94435B",
    zari: "#E4E2EA",
    zariLit: "#FFFFFF",
    zariDeep: "#9C98A8",
    meena: "#F3C4CC",
    ink: "#FFF4F2",
    inkSoft: "#F6D5D8",
  },
  neelambari: {
    silk: "#14214B",
    silkDeep: "#0B1433",
    silkLit: "#22336B",
    zari: "#E0B45A",
    zariLit: "#F9E3A8",
    zariDeep: "#9C7128",
    meena: "#B4304C",
    ink: "#F6ECD8",
    inkSoft: "#CBC5DA",
  },
};

export const DEFAULT_PALETTE = "lal";

export function paletteFor(name: string | undefined): BanarasiPalette {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

/** CSS custom properties for a palette, set on the template root. */
export function paletteVars(p: BanarasiPalette): Record<string, string> {
  return {
    "--bn-silk": p.silk,
    "--bn-silk-deep": p.silkDeep,
    "--bn-silk-lit": p.silkLit,
    "--bn-zari": p.zari,
    "--bn-zari-lit": p.zariLit,
    "--bn-zari-deep": p.zariDeep,
    "--bn-meena": p.meena,
    "--bn-ink": p.ink,
    "--bn-ink-soft": p.inkSoft,
  };
}

/** Words the template says itself. Owner content never lives here. */
export const COPY = {
  and: "and",
  skipLabel: "Skip the weaving and open the invitation",
  familiesHeading: "With the blessings of our families",
  countdownUntil: "until the",
  countdownLive: "The celebrations have begun",
  countdownPast: "Thank you for celebrating with us",
  countdownUnits: { days: ["day", "days"], hours: ["hour", "hours"], minutes: ["minute", "minutes"], seconds: ["second", "seconds"] },
  storyHeading: "How it began",
  eventsHeading: "The ceremonies",
  galleryHeading: "Glimpses",
  rsvpHeading: "Will you be there?",
  rsvpDeadlinePrefix: "Please reply by",
  rsvpClosed: "Replies are closed now. We hope to see you there.",
  rsvpName: "Your name",
  rsvpChoiceLegend: "Your reply",
  rsvpChoices: {
    ATTENDING: "Joyfully attending",
    MAYBE: "Not sure yet",
    NOT_ATTENDING: "Sorry, can’t make it",
  },
  rsvpGuests: "How many of you are coming?",
  rsvpFewer: "One fewer guest",
  rsvpMore: "One more guest",
  rsvpPhone: "Phone (optional)",
  rsvpNote: "A note for the couple (optional)",
  rsvpSend: "Send reply",
  rsvpSending: "Sending…",
  /** "Thank you" in Devanagari, woven like the names. */
  rsvpThanksHi: "धन्यवाद",
  rsvpThanks: "Thank you",
  rsvpThanksLine: {
    ATTENDING: "Your place is saved. We’ll see you at the mandap.",
    MAYBE: "We hope you can make it. You can change your reply any time.",
    NOT_ATTENDING: "You’ll be missed. Thank you for letting us know.",
  },
  rsvpChange: "Change reply",
  contactsHeading: "Questions? Call us",
  call: "Call",
  whatsapp: "WhatsApp",
  /** "Shubh vivah" — the blessing printed on every North Indian wedding card. */
  closingHi: "शुभ विवाह",
  closing: "Your presence is our blessing",
  closingSignoff: "With love",
  directions: "Directions",
  calendar: "Add to calendar",
  dressCode: "Dress",
  madeWith: "Made with WelcomeMe",
} as const;

/**
 * The weave — one orchestrated opening, then stillness (see DESIGN.md).
 * Times in ms. banarasi.css reads these through CSS custom properties set on
 * the hero, so the choreography lives in one place.
 */
export const TIMING = {
  /** Warp threads drop onto the loom. */
  warpFor: 650,
  /** The weft beats in, pick by pick, bottom to top. */
  weaveAt: 600,
  weaveFor: 1700,
  invocation: 2100,
  firstName: 2350,
  ornament: 2850,
  secondName: 2950,
  /** The zari catches the light once. */
  sheen: 3700,
  beats: [3500, 3650, 3800],
  /** Everything has settled; the skip button goes. */
  done: 4700,
} as const;

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
