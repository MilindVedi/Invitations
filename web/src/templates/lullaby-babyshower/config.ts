/**
 * Everything about Lullaby that is not the owner's content: palettes, the
 * words the template says itself, and motion timing. Owner content (names,
 * events, photos…) comes from InvitationContent — see model.ts.
 */

export interface LullabyPalette {
  /** Hero sky, top → horizon glow. */
  skyTop: string;
  skyMid: string;
  skyGlow: string;
  /** Evening section (hosts, note, cover photo). */
  evening: string;
  eveningLow: string;
  /** Words on the evening sky. */
  ink: string;
  inkSoft: string;
  /** Thread for strings on the light sky. */
  thread: string;
  /** Night half of the page, top → bottom. */
  night: string;
  nightDeep: string;
  /** Words and stitches at night. */
  cream: string;
  creamSoft: string;
  /** Felt colours: [face, cut edge]. */
  moon: string;
  moonEdge: string;
  glow: string;
  star: string;
  starEdge: string;
  starAlt: string;
  starAltEdge: string;
  cloud: string;
  cloudEdge: string;
  cloudBack: string;
  elephant: string;
  elephantEdge: string;
  ear: string;
  blanket: string;
  blanketEdge: string;
  wood: string;
  woodDark: string;
  /** Running stitch on light felt. */
  stitch: string;
}

export const PALETTES: Record<string, LullabyPalette> = {
  dusk: {
    skyTop: "#B9AED6",
    skyMid: "#D8C3D9",
    skyGlow: "#F4CDB4",
    evening: "#F5D3BE",
    eveningLow: "#EEC7BF",
    ink: "#2A2D54",
    inkSoft: "#4E4670",
    thread: "rgba(42, 45, 84, 0.42)",
    night: "#343A6B",
    nightDeep: "#181B3A",
    cream: "#FBF1E3",
    creamSoft: "#D3CCE6",
    moon: "#F3D58B",
    moonEdge: "#D2AB5B",
    glow: "#FFE7A8",
    star: "#F6C9A0",
    starEdge: "#D9A276",
    starAlt: "#F3D58B",
    starAltEdge: "#D2AB5B",
    cloud: "#FCF6F0",
    cloudEdge: "#D9CCE2",
    cloudBack: "#E6DCEE",
    elephant: "#9C94C6",
    elephantEdge: "#7870A6",
    ear: "#EDBDB4",
    blanket: "#F2B49C",
    blanketEdge: "#D48E78",
    wood: "#D7AB7C",
    woodDark: "#A9794A",
    stitch: "#6F6492",
  },
  mint: {
    skyTop: "#B5D8C8",
    skyMid: "#D5E8D3",
    skyGlow: "#FAEEC6",
    evening: "#F9EDCB",
    eveningLow: "#F1E3BC",
    ink: "#1D3838",
    inkSoft: "#3E5A56",
    thread: "rgba(29, 56, 56, 0.4)",
    night: "#2B5052",
    nightDeep: "#13272A",
    cream: "#FCF7E8",
    creamSoft: "#C8DDD3",
    moon: "#F6D978",
    moonEdge: "#D3B04B",
    glow: "#FFF1B0",
    star: "#F5C98E",
    starEdge: "#D7A464",
    starAlt: "#FCF7E8",
    starAltEdge: "#D2D9C4",
    cloud: "#FFFBF1",
    cloudEdge: "#CFE2D6",
    cloudBack: "#E1EEE5",
    elephant: "#9DB8AC",
    elephantEdge: "#7A988B",
    ear: "#F2C8B5",
    blanket: "#F3D07A",
    blanketEdge: "#D2AD52",
    wood: "#D9B286",
    woodDark: "#A9804F",
    stitch: "#4F6E66",
  },
  blush: {
    skyTop: "#DDB3BA",
    skyMid: "#ECCDCB",
    skyGlow: "#FBE8D8",
    evening: "#FAE7DA",
    eveningLow: "#F3D9CF",
    ink: "#47222F",
    inkSoft: "#6C4552",
    thread: "rgba(71, 34, 47, 0.38)",
    night: "#4A3346",
    nightDeep: "#231824",
    cream: "#FDF3EB",
    creamSoft: "#E5CFD6",
    moon: "#F5E0A6",
    moonEdge: "#D6BC7A",
    glow: "#FFEDC4",
    star: "#BFCCA9",
    starEdge: "#98A882",
    starAlt: "#FDF3EB",
    starAltEdge: "#E3CFC9",
    cloud: "#FFF8F3",
    cloudEdge: "#ECD3D2",
    cloudBack: "#F3E1DE",
    elephant: "#A7B69A",
    elephantEdge: "#84967A",
    ear: "#F1C3BE",
    blanket: "#E8A6A5",
    blanketEdge: "#C88483",
    wood: "#D6AE87",
    woodDark: "#A57C55",
    stitch: "#7B5562",
  },
};

export const DEFAULT_PALETTE = "dusk";

export function paletteFor(name: string | undefined): LullabyPalette {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

const kebab = (key: string) => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** CSS custom properties for a palette, set on the template root: skyTop → --lb-sky-top. */
export function paletteVars(palette: LullabyPalette): Record<string, string> {
  return Object.fromEntries(Object.entries(palette).map(([key, value]) => [`--lb-${kebab(key)}`, value]));
}

/** Words the template says itself. Owner content never lives here. */
export const COPY = {
  gateLine: "You’re invited",
  gateHint: "Tap the moon to open",
  openLabel: "Open the invitation",
  hostsHeading: "With love from",
  sleepsMany: "sleeps until the",
  sleepsOne: "sleep until the",
  today: "Today",
  todayLine: "is today, at",
  countdownLive: "It’s happening now",
  countdownPast: "Thank you for all the blessings",
  eventsHeading: "When & where",
  dressCodeLabel: "Dress code",
  directions: "Directions",
  calendar: "Add to calendar",
  storyHeading: "Our story so far",
  galleryHeading: "A few favourites",
  galleryRegion: "Photographs — swipe to see more",
  rsvpHeading: "Will you come?",
  rsvpDeadlinePrefix: "Please reply by",
  rsvpClosed: "Replies are closed now. We hope to see you there.",
  rsvpName: "Your name",
  rsvpReply: "Your reply",
  rsvpChoices: {
    ATTENDING: "Yes, I’ll be there",
    MAYBE: "Maybe",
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
    ATTENDING: "We’ve saved you a seat. See you there.",
    MAYBE: "We hope you can make it. You can change your reply any time.",
    NOT_ATTENDING: "You’ll be missed. Thank you for your blessings all the same.",
  },
  rsvpChange: "Change my reply",
  contactsHeading: "Questions or directions",
  call: "Call",
  whatsapp: "WhatsApp",
  closing: "Until then, sleep tight.",
  closingSignoff: "With love,",
  madeWith: "Made with WelcomeMe",
} as const;

/** Motion — one vocabulary for the whole template (see DESIGN.md). */
export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;

/** The whole mobile lowering on its hanger. */
export const DROP_SPRING = { type: "spring", stiffness: 55, damping: 10, mass: 1.1 } as const;

/** A pendulum spring for a thread of `length` px: longer threads swing slower. */
export function pendulum(length: number) {
  const period = 0.9 + length / 250;
  const stiffness = ((2 * Math.PI) / period) ** 2;
  return { type: "spring" as const, stiffness, damping: 2 * 0.12 * Math.sqrt(stiffness), mass: 1, restDelta: 0.05, restSpeed: 0.6 };
}
