import { Mukta_Vaani, Petrona } from "next/font/google";

/**
 * Petrona (display) and Mukta Vaani (text). See DESIGN.md. Petrona is a
 * sturdy, warm text-serif with a real italic — it reads like the lettering on a
 * steel dabba or a ration-shop sign, not like a wedding. Mukta Vaani is a quiet
 * humanist sans that also carries Gujarati, so a family that writes its name
 * in Gujarati gets a native face.
 */
export const displayFont = Petrona({
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  variable: "--ub-font-display",
  display: "swap",
});

export const textFont = Mukta_Vaani({
  weight: ["400", "500", "600"],
  subsets: ["latin", "latin-ext", "gujarati"],
  variable: "--ub-font-text",
  display: "swap",
});
