/**
 * Everything about the Chaabi template that is not the owner's content:
 * palettes (painted wood, the metal of the lock and the tag), the words the
 * template says itself, and the timing and springs of the lock-and-key moment.
 * The owner's content comes from InvitationContent through model.ts.
 *
 * To make a variant: add a palette here and select it with
 * `content.theme.palette`.
 */

export interface ChaabiPalette {
  /** The painted planks behind the lock (hero). */
  wood: string;
  woodDeep: string;
  /** The page below: same paint, smoother. */
  wall: string;
  /** A slightly deeper band (countdown, closing). */
  band: string;
  ink: string;
  inkSoft: string;
  /** Small coloured text on the wall: dates, times. */
  accent: string;
  /** Text on an accent-filled button. */
  onAccent: string;
  onWood: string;
  onWoodSoft: string;
  /** The "Turn the key" hint on the planks. */
  hint: string;
  /** Lock and key: highlight, body, shadow, deepest line. */
  metal: [string, string, string, string];
  /** Key-tag and event tags: highlight, body, shadow. */
  tag: [string, string, string];
  /** Letters punched into a tag. */
  stamp: string;
  stampSoft: string;
}

export const PALETTES: Record<string, ChaabiPalette> = {
  peetal: {
    wood: "#1E5B57",
    woodDeep: "#164744",
    wall: "#183F3C",
    band: "#123230",
    ink: "#F2EAD3",
    inkSoft: "#BCD0C8",
    accent: "#E2BE6A",
    onAccent: "#1D1405",
    onWood: "#F2EAD3",
    onWoodSoft: "#CFE0D9",
    hint: "#EAC97A",
    metal: ["#F6DE9C", "#CFA650", "#8F6A26", "#4E380F"],
    tag: ["#F2D891", "#D6B263", "#A47F36"],
    stamp: "#33240A",
    stampSoft: "#4F3B13",
  },
  genda: {
    wood: "#E39B26",
    woodDeep: "#C47F14",
    wall: "#F6E6C0",
    band: "#EFD59C",
    ink: "#2D2112",
    inkSoft: "#5A4526",
    accent: "#8E3F0B",
    onAccent: "#FFF6E6",
    onWood: "#2D2112",
    onWoodSoft: "#3F2B10",
    hint: "#2D2112",
    metal: ["#F4F6F7", "#C3C9CD", "#80888E", "#373D42"],
    tag: ["#F1F3F4", "#CED3D6", "#99A0A5"],
    stamp: "#1F2427",
    stampSoft: "#424A4F",
  },
  neel: {
    wood: "#2A3A70",
    woodDeep: "#1F2C58",
    wall: "#1C2750",
    band: "#151E40",
    ink: "#F1E9D8",
    inkSoft: "#C4C8DE",
    accent: "#DDB972",
    onAccent: "#1A1306",
    onWood: "#F1E9D8",
    onWoodSoft: "#CDD1E6",
    hint: "#E2BF7A",
    metal: ["#E6C783", "#B08A48", "#725427", "#3A2A12"],
    tag: ["#E0C17F", "#BF9A55", "#8C6C33"],
    stamp: "#2A1D07",
    stampSoft: "#3F2E0F",
  },
};

export const DEFAULT_PALETTE = "peetal";

export function paletteFor(name: string | undefined): ChaabiPalette {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

/** CSS custom properties for a palette, set on the template root. */
export function paletteVars(p: ChaabiPalette): Record<string, string> {
  return {
    "--ck-wood": p.wood,
    "--ck-wood-deep": p.woodDeep,
    "--ck-wall": p.wall,
    "--ck-band": p.band,
    "--ck-ink": p.ink,
    "--ck-ink-soft": p.inkSoft,
    "--ck-accent": p.accent,
    "--ck-on-accent": p.onAccent,
    "--ck-on-wood": p.onWood,
    "--ck-on-wood-soft": p.onWoodSoft,
    "--ck-hint": p.hint,
    "--ck-m1": p.metal[0],
    "--ck-m2": p.metal[1],
    "--ck-m3": p.metal[2],
    "--ck-m4": p.metal[3],
    "--ck-t1": p.tag[0],
    "--ck-t2": p.tag[1],
    "--ck-t3": p.tag[2],
    "--ck-stamp": p.stamp,
    "--ck-stamp-soft": p.stampSoft,
  };
}

/** Words the template says itself. Owner content never lives here. Works for a griha pravesh, a first flat or a plain housewarming. */
export const COPY = {
  and: "and",
  openHint: "Turn the key",
  openLabel: "Turn the key and open the invitation",
  hostsHeading: "With love from",
  countdownUntil: "until",
  countdownLive: "The lock is off — come on in",
  countdownPast: "Thank you for coming home with us",
  countdownWaiting: "Counting the days",
  countdownUnits: { days: ["day", "days"], hours: ["hour", "hours"], minutes: ["minute", "minutes"], seconds: ["second", "seconds"] },
  eventsHeading: "Come over",
  storyHeading: "How we found it",
  galleryHeading: "Around the house",
  rsvpHeading: "Will you come?",
  rsvpDeadlinePrefix: "Please reply by",
  rsvpClosed: "Replies are closed now. We hope to see you there.",
  rsvpName: "Your name",
  rsvpChoiceLegend: "Your reply",
  rsvpChoices: {
    ATTENDING: "We’ll be there",
    MAYBE: "Not sure yet",
    NOT_ATTENDING: "Sorry, can’t make it",
  },
  rsvpGuests: "How many of you are coming?",
  rsvpFewer: "One fewer guest",
  rsvpMore: "One more guest",
  rsvpPhone: "Phone (optional)",
  rsvpNote: "A note for the hosts (optional)",
  rsvpSend: "Send reply",
  rsvpSending: "Sending…",
  rsvpThanks: "Thank you",
  rsvpThanksLine: {
    ATTENDING: "Your name is on the tag. See you at the door.",
    MAYBE: "We hope you can make it. You can change your reply any time.",
    NOT_ATTENDING: "You’ll be missed. Come and see the place another day.",
  },
  rsvpChange: "Change reply",
  contactsHeading: "Lost on the way? Call us",
  call: "Call",
  whatsapp: "WhatsApp",
  closing: "The kettle will be on.",
  closingSignoff: "See you at home",
  directions: "Directions",
  calendar: "Add to calendar",
  dressCode: "Dress",
  madeWith: "Made with WelcomeMe",
} as const;

/**
 * A damped spring sampled into a CSS linear() easing, so the CSS animations
 * overshoot and settle like a real spring (values above 1 are the overshoot).
 * Pure maths, so server and client produce the same string.
 */
function spring(stiffness: number, damping: number): { easing: string; ms: number } {
  const w0 = Math.sqrt(stiffness);
  const zeta = damping / (2 * w0);
  const wd = w0 * Math.sqrt(1 - zeta * zeta);
  const at = (t: number) => 1 - Math.exp(-zeta * w0 * t) * (Math.cos(wd * t) + ((zeta * w0) / wd) * Math.sin(wd * t));
  // Settled once the envelope is under half a percent.
  const seconds = Math.log(200) / (zeta * w0);
  const steps = 48;
  const points: string[] = [];
  for (let i = 0; i <= steps; i++) points.push(i === steps ? "1" : at((seconds * i) / steps).toFixed(4));
  return { easing: `linear(${points.join(", ")})`, ms: Math.round(seconds * 1000) };
}

/** The key's two clicks: stiff, about 12% overshoot. */
export const SPRING_CLICK = spring(420, 23);
/** The shackle springing up: about 25% overshoot. */
export const SPRING_SHACKLE = spring(520, 18);
/** The tag swinging round on its ring: loose, about 30% overshoot. */
export const SPRING_SWING = spring(70, 6);

/**
 * The lock-and-key moment, in ms from the tap (see DESIGN.md):
 * slide in, click, click, the shackle springs, the tag swings round, the words.
 */
export const TIMING = {
  insert: 0,
  insertMs: 560,
  turn1: 700,
  turn2: 1250,
  shackle: 1640,
  swing: 1600,
  glint: 2350,
  beats: [2550, 2700, 2850],
  /** Everything final; the page is static from here. */
  settle: 3500,
} as const;

/** CSS custom properties for the timing, set on the template root. */
export function timingVars(): Record<string, string> {
  return {
    "--ck-at-insert": `${TIMING.insert}ms`,
    "--ck-insert-ms": `${TIMING.insertMs}ms`,
    "--ck-at-turn1": `${TIMING.turn1}ms`,
    "--ck-at-turn2": `${TIMING.turn2}ms`,
    "--ck-at-shackle": `${TIMING.shackle}ms`,
    "--ck-at-swing": `${TIMING.swing}ms`,
    "--ck-at-glint": `${TIMING.glint}ms`,
    "--ck-at-b0": `${TIMING.beats[0]}ms`,
    "--ck-at-b1": `${TIMING.beats[1]}ms`,
    "--ck-at-b2": `${TIMING.beats[2]}ms`,
    "--ck-click": SPRING_CLICK.easing,
    "--ck-click-ms": `${SPRING_CLICK.ms}ms`,
    "--ck-shackle": SPRING_SHACKLE.easing,
    "--ck-shackle-ms": `${SPRING_SHACKLE.ms}ms`,
    "--ck-swing": SPRING_SWING.easing,
    "--ck-swing-ms": `${SPRING_SWING.ms}ms`,
  };
}

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
