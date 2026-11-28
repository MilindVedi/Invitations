import type { Occasion } from "@/lib/api/types";

/**
 * How the studio talks about each occasion: what it asks, how it turns the
 * answers into a headline, and the photo that stands for it on the first
 * screen. Wording is conversational on purpose — the studio asks one thing at
 * a time, the way a stationer would.
 */
export type PeopleShape = "pair" | "one" | "family" | "title";

export interface OccasionInfo {
  key: Occasion;
  label: string;
  /** One line under the label on the first screen. */
  line: string;
  photo: string;
  people: PeopleShape;
  /** The first question. */
  question: string;
  /** Field labels for the people question. */
  nameLabels: [string, string?];
  namePlaceholders: [string, string?];
  /** Host roles written for the two people (pair occasions). */
  roles?: [string, string];
  /** A big number the occasion can feature: age, years together. */
  milestone?: { label: string; placeholder: string };
  subtitle: string;
  /** Starting message — generic (no names), so it is safe to keep as it is. */
  message: string;
  mainEvent: string;
}

export const OCCASIONS: OccasionInfo[] = [
  {
    key: "ENGAGEMENT",
    label: "Engagement",
    line: "Rings, two families and the first yes",
    photo: "/demo/photos/heart-hands-sunset.webp",
    people: "pair",
    question: "Who is getting engaged?",
    nameLabels: ["First name", "And"],
    namePlaceholders: ["Aditya", "Meera"],
    roles: ["Groom-to-be", "Bride-to-be"],
    subtitle: "are getting engaged",
    message: "With the blessings of our families, we would love for you to be there as we exchange rings and begin our forever.",
    mainEvent: "Ring Ceremony",
  },
  {
    key: "WEDDING",
    label: "Wedding",
    line: "Every ceremony, from haldi to vidaai",
    photo: "/demo/photos/string-lights-lane.webp",
    people: "pair",
    question: "Who is getting married?",
    nameLabels: ["First name", "And"],
    namePlaceholders: ["Karthik", "Ananya"],
    roles: ["Groom", "Bride"],
    subtitle: "are getting married",
    message: "Together with our families, we request the pleasure of your company as we begin our life together. Your presence is the only gift we ask for.",
    mainEvent: "Wedding",
  },
  {
    key: "BIRTHDAY",
    label: "Birthday",
    line: "Cake, candles and everyone they love",
    photo: "/demo/photos/balloon-sky.webp",
    people: "one",
    question: "Whose birthday is it?",
    nameLabels: ["Their name"],
    namePlaceholders: ["Kiaan"],
    milestone: { label: "Turning", placeholder: "5" },
    subtitle: "Join us to celebrate",
    message: "Cake, games and plenty of laughter — the day would not be complete without you. Come celebrate with us!",
    mainEvent: "Birthday Party",
  },
  {
    key: "ANNIVERSARY",
    label: "Anniversary",
    line: "Years together, and worth a party",
    photo: "/demo/photos/couple-bench.webp",
    people: "pair",
    question: "Whose anniversary is it?",
    nameLabels: ["First name", "And"],
    namePlaceholders: ["Suresh", "Lata"],
    roles: ["Husband", "Wife"],
    milestone: { label: "Years together", placeholder: "25" },
    subtitle: "celebrate their anniversary",
    message: "Years of love, laughter and each other. Join us for an evening to celebrate the journey — and the people who made it special.",
    mainEvent: "Anniversary Dinner",
  },
  {
    key: "BABY_SHOWER",
    label: "Baby shower",
    line: "A godh bharai for the little one on the way",
    photo: "/demo/photos/pink-clouds.webp",
    people: "pair",
    question: "Who are the parents-to-be?",
    nameLabels: ["Mother-to-be", "And"],
    namePlaceholders: ["Riya", "Karan"],
    roles: ["Mom-to-be", "Dad-to-be"],
    subtitle: "are expecting — come bless the little one",
    message: "A little one is on the way! Join us for a godh bharai full of blessings, laughter and love for the parents-to-be.",
    mainEvent: "Godh Bharai",
  },
  {
    key: "HOUSEWARMING",
    label: "Housewarming",
    line: "A griha pravesh, and a first welcome home",
    photo: "/demo/photos/yellow-house.webp",
    people: "family",
    question: "Whose new home is it?",
    nameLabels: ["The family"],
    namePlaceholders: ["The Sharma family"],
    subtitle: "invite you to our griha pravesh",
    message: "We have found our new home, and it won’t feel complete until you have walked through its door. Join us for the griha pravesh and a meal together.",
    mainEvent: "Griha Pravesh Puja",
  },
  {
    key: "OTHER",
    label: "Something else",
    line: "A puja, a festival night, a get-together",
    photo: "/demo/photos/sparkler-hands.webp",
    people: "title",
    question: "What are you celebrating?",
    nameLabels: ["Call it"],
    namePlaceholders: ["Diwali at the Kapoors’"],
    subtitle: "You are warmly invited",
    message: "Join us for an evening of good food, warm company and celebration. It would not be the same without you.",
    mainEvent: "The Celebration",
  },
];

export function occasionInfo(key: Occasion | string | null | undefined): OccasionInfo | undefined {
  return OCCASIONS.find((o) => o.key === key);
}

/** The headline from the people answers: "Aditya & Meera", "Kiaan turns 5!", "The Sharma family". */
export function headlineFor(info: OccasionInfo, names: [string, string], milestone: string): string {
  const [a, b] = [names[0].trim(), names[1].trim()];
  switch (info.people) {
    case "pair":
      return a && b ? `${a} & ${b}` : a || b;
    case "one":
      if (!a) return "";
      return milestone.trim() ? `${a} turns ${milestone.trim()}!` : `${a}’s Birthday`;
    case "family":
    case "title":
      return a;
  }
}
