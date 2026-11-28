import type { ViewableSite } from "@/templates/kit/types";

/** Messages between the editor and its preview iframe (same origin only). */
export const STUDIO_SOURCE = "welcomeme-studio";
export const LIVE_SOURCE = "welcomeme-live";

export type StudioMessage = { source: typeof STUDIO_SOURCE; type: "site"; site: ViewableSite; skipIntro?: boolean };
export type LiveMessage = { source: typeof LIVE_SOURCE; type: "ready" };
