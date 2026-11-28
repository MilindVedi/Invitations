import { Kalnia, Onest } from "next/font/google";

export const studioDisplay = Kalnia({ subsets: ["latin"], variable: "--st-font-display", display: "swap" });
export const studioText = Onest({ subsets: ["latin"], variable: "--st-font-text", display: "swap" });

export const studioFonts = `${studioDisplay.variable} ${studioText.variable}`;
