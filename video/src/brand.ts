import { loadFont as loadKalnia } from "@remotion/google-fonts/Kalnia";
import { loadFont as loadOnest } from "@remotion/google-fonts/Onest";
import { Easing } from "remotion";

// The studio palette (web/src/studio/studio.css).
export const C = {
  night: "#23122a",
  plum: "#34193d",
  plumLit: "#432150",
  line: "#4d2c55",
  lamp: "#f6b04b",
  marigold: "#f2a33a",
  marigoldLit: "#f7b95e",
  ivory: "#faf3e8",
  mist: "#cdb9d2",
  ink: "#2b1830",
} as const;

export const display = loadKalnia("normal", { weights: ["500", "600"], subsets: ["latin"] }).fontFamily;
export const text = loadOnest("normal", { weights: ["400", "500", "600"], subsets: ["latin"] }).fontFamily;

// Strong ease-out for entrances, strong ease-in-out for on-screen movement (studio --st-ease-*).
export const easeOut = Easing.bezier(0.23, 1, 0.32, 1);
export const easeInOut = Easing.bezier(0.77, 0, 0.175, 1);
