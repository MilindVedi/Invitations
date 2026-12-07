/**
 * Everything about the Taare template that is not the owner's content:
 * palettes, the words the template says itself, the city table that gives the
 * chart its coordinates, and motion timing. The owner's content comes from
 * InvitationContent through model.ts.
 *
 * To make a variant: add a palette here and select it with
 * `content.theme.palette`.
 */

export interface TaarePalette {
  /** The page: night sky, or paper in the printed version. */
  sky: string;
  skyDeep: string;
  skyLit: string;
  /** Graticule, rings and hairlines (used at reduced strength). */
  grid: string;
  ink: string;
  inkSoft: string;
  /** Bright stars, headings' details, the primary button. */
  star: string;
  /** The brightest star, the one that joins the initials. */
  starHot: string;
  /** Second star colour — cooler/redder stars, the date pointer. */
  rose: string;
  /** The constellation's lines. */
  line: string;
  /** Text on the primary button. */
  onStar: string;
  /** Background starfield dots. */
  field: string;
  light: boolean;
}

export const PALETTES: Record<string, TaarePalette> = {
  midnight: {
    sky: "#131A3A",
    skyDeep: "#0C1129",
    skyLit: "#1C2550",
    grid: "#8D97CC",
    ink: "#F3EAD3",
    inkSoft: "#BDB9D3",
    star: "#F4C66A",
    starHot: "#FFF1CF",
    rose: "#EBA59B",
    line: "#F4C66A",
    onStar: "#131A3A",
    field: "#F3EAD3",
    light: false,
  },
  dusk: {
    sky: "#2A1C48",
    skyDeep: "#1C1233",
    skyLit: "#382760",
    grid: "#B29BD6",
    ink: "#F8EADF",
    inkSoft: "#D3C4DD",
    star: "#F6B77C",
    starHot: "#FFE9D2",
    rose: "#F08FA0",
    line: "#F6B77C",
    onStar: "#2A1C48",
    field: "#F8EADF",
    light: false,
  },
  chart: {
    sky: "#EEE8D8",
    skyDeep: "#E3DBC6",
    skyLit: "#F7F2E6",
    grid: "#23336B",
    ink: "#17244F",
    inkSoft: "#45507A",
    star: "#17244F",
    starHot: "#17244F",
    rose: "#A02C48",
    line: "#A02C48",
    onStar: "#F7F2E6",
    field: "#17244F",
    light: true,
  },
};

export const DEFAULT_PALETTE = "midnight";

export function paletteFor(name: string | undefined): TaarePalette {
  return PALETTES[name ?? ""] ?? PALETTES[DEFAULT_PALETTE];
}

/** CSS custom properties for a palette, set on the template root. */
export function paletteVars(p: TaarePalette): Record<string, string> {
  return {
    "--ta-sky": p.sky,
    "--ta-sky-deep": p.skyDeep,
    "--ta-sky-lit": p.skyLit,
    "--ta-grid": p.grid,
    "--ta-ink": p.ink,
    "--ta-ink-soft": p.inkSoft,
    "--ta-star": p.star,
    "--ta-star-hot": p.starHot,
    "--ta-rose": p.rose,
    "--ta-line": p.line,
    "--ta-on-star": p.onStar,
  };
}

/**
 * Cities the chart can put a latitude and longitude to, matched against the
 * first event's address and venue. Unknown places simply print without
 * coordinates. Aliases share an entry.
 */
export const CITIES: { names: string[]; label: string; lat: number; lon: number }[] = [
  { names: ["mumbai", "bombay"], label: "Mumbai", lat: 19.076, lon: 72.8777 },
  { names: ["navi mumbai"], label: "Navi Mumbai", lat: 19.033, lon: 73.0297 },
  { names: ["thane"], label: "Thane", lat: 19.2183, lon: 72.9781 },
  { names: ["new delhi", "delhi"], label: "Delhi", lat: 28.6139, lon: 77.209 },
  { names: ["gurugram", "gurgaon"], label: "Gurugram", lat: 28.4595, lon: 77.0266 },
  { names: ["noida"], label: "Noida", lat: 28.5355, lon: 77.391 },
  { names: ["bengaluru", "bangalore"], label: "Bengaluru", lat: 12.9716, lon: 77.5946 },
  { names: ["hyderabad", "secunderabad"], label: "Hyderabad", lat: 17.385, lon: 78.4867 },
  { names: ["chennai", "madras"], label: "Chennai", lat: 13.0827, lon: 80.2707 },
  { names: ["kolkata", "calcutta"], label: "Kolkata", lat: 22.5726, lon: 88.3639 },
  { names: ["pune", "poona"], label: "Pune", lat: 18.5204, lon: 73.8567 },
  { names: ["ahmedabad"], label: "Ahmedabad", lat: 23.0225, lon: 72.5714 },
  { names: ["jaipur"], label: "Jaipur", lat: 26.9124, lon: 75.7873 },
  { names: ["lucknow"], label: "Lucknow", lat: 26.8467, lon: 80.9462 },
  { names: ["kanpur"], label: "Kanpur", lat: 26.4499, lon: 80.3319 },
  { names: ["nagpur"], label: "Nagpur", lat: 21.1458, lon: 79.0882 },
  { names: ["indore"], label: "Indore", lat: 22.7196, lon: 75.8577 },
  { names: ["bhopal"], label: "Bhopal", lat: 23.2599, lon: 77.4126 },
  { names: ["surat"], label: "Surat", lat: 21.1702, lon: 72.8311 },
  { names: ["vadodara", "baroda"], label: "Vadodara", lat: 22.3072, lon: 73.1812 },
  { names: ["rajkot"], label: "Rajkot", lat: 22.3039, lon: 70.8022 },
  { names: ["chandigarh", "mohali", "panchkula"], label: "Chandigarh", lat: 30.7333, lon: 76.7794 },
  { names: ["ludhiana"], label: "Ludhiana", lat: 30.901, lon: 75.8573 },
  { names: ["amritsar"], label: "Amritsar", lat: 31.634, lon: 74.8723 },
  { names: ["panaji", "panjim", "goa"], label: "Goa", lat: 15.4909, lon: 73.8278 },
  { names: ["kochi", "cochin", "ernakulam"], label: "Kochi", lat: 9.9312, lon: 76.2673 },
  { names: ["thiruvananthapuram", "trivandrum"], label: "Thiruvananthapuram", lat: 8.5241, lon: 76.9366 },
  { names: ["coimbatore"], label: "Coimbatore", lat: 11.0168, lon: 76.9558 },
  { names: ["madurai"], label: "Madurai", lat: 9.9252, lon: 78.1198 },
  { names: ["mysuru", "mysore"], label: "Mysuru", lat: 12.2958, lon: 76.6394 },
  { names: ["mangaluru", "mangalore"], label: "Mangaluru", lat: 12.9141, lon: 74.856 },
  { names: ["visakhapatnam", "vizag"], label: "Visakhapatnam", lat: 17.6868, lon: 83.2185 },
  { names: ["bhubaneswar"], label: "Bhubaneswar", lat: 20.2961, lon: 85.8245 },
  { names: ["patna"], label: "Patna", lat: 25.5941, lon: 85.1376 },
  { names: ["varanasi", "banaras", "benares"], label: "Varanasi", lat: 25.3176, lon: 82.9739 },
  { names: ["agra"], label: "Agra", lat: 27.1767, lon: 78.0081 },
  { names: ["udaipur"], label: "Udaipur", lat: 24.5854, lon: 73.7125 },
  { names: ["jodhpur"], label: "Jodhpur", lat: 26.2389, lon: 73.0243 },
  { names: ["guwahati"], label: "Guwahati", lat: 26.1445, lon: 91.7362 },
  { names: ["dehradun"], label: "Dehradun", lat: 30.3165, lon: 78.0322 },
  { names: ["shimla"], label: "Shimla", lat: 31.1048, lon: 77.1734 },
  { names: ["srinagar"], label: "Srinagar", lat: 34.0837, lon: 74.7973 },
  { names: ["raipur"], label: "Raipur", lat: 21.2514, lon: 81.6296 },
  { names: ["ranchi"], label: "Ranchi", lat: 23.3441, lon: 85.3096 },
  { names: ["nashik", "nasik"], label: "Nashik", lat: 19.9975, lon: 73.7898 },
  { names: ["dubai"], label: "Dubai", lat: 25.2048, lon: 55.2708 },
  { names: ["singapore"], label: "Singapore", lat: 1.3521, lon: 103.8198 },
  { names: ["london"], label: "London", lat: 51.5072, lon: -0.1276 },
];

/** Words the template says itself. Owner content never lives here. */
export const COPY = {
  and: "and",
  plate: "Plate",
  skyOver: "the sky over",
  skyOverCap: "The sky over",
  skyOn: "The sky on our evening",
  lat: "Lat.",
  lon: "Long.",
  epoch: "Epoch",
  site: "Site",
  open: "Connect the stars",
  chartLabel: (initials: string) => `A star chart with ${initials} drawn in the stars`,
  familiesHeading: "With love from",
  countdownUntil: "until the",
  countdownLive: "We’re celebrating right now",
  countdownPast: "Thank you for celebrating with us",
  countdownUnits: { days: ["day", "days"], hours: ["hour", "hours"], minutes: ["minute", "minutes"], seconds: ["second", "seconds"] },
  storyHeading: "Our story, by the moon",
  eventsHeading: "When and where",
  galleryHeading: "Snapshots",
  rsvpHeading: "Will you join us?",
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
  rsvpNote: "A note for the couple (optional)",
  rsvpSend: "Send reply",
  rsvpSending: "Sending…",
  rsvpThanks: "Thank you",
  rsvpThanksLine: {
    ATTENDING: "You’re on the chart. See you under the stars.",
    MAYBE: "We hope you can make it. You can change your reply any time.",
    NOT_ATTENDING: "You’ll be missed. Thank you for letting us know.",
  },
  rsvpChange: "Change reply",
  contactsHeading: "Questions? Call us",
  call: "Call",
  whatsapp: "WhatsApp",
  closing: "See you under the same sky",
  closingSignoff: "With love",
  logDate: "Date",
  logTime: "Time",
  logSite: "Where",
  logDress: "Dress",
  logNotes: "Notes",
  directions: "Directions",
  calendar: "Add to calendar",
  madeWith: "Made with WelcomeMe",
} as const;

/**
 * The drawing, in ms from the guest's tap. Each line of the constellation
 * starts `step` after the previous and takes `seg` to draw, so the pen moves
 * at one pace however many lines the initials need.
 */
export const TIMING = {
  start: 250,
  step: 150,
  seg: 340,
  /** After the last line lands: the joining star flares. */
  flare: 120,
  /** After the flare: the names. */
  names: 420,
  /** After the names: nothing animates any more. */
  settle: 1400,
} as const;

export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
