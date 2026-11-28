import { toKitModel, type KitModel, type KitPerson } from "../kit/model";
import type { ViewableSite } from "../kit/types";

/**
 * The kit model plus what Toran draws on top of it: who goes on the brass
 * nameplate, who signs the letter, and how large the painted name can be.
 */
export interface ToranModel extends KitModel {
  /** The nameplate: every host, or the pair, or nothing. */
  plate: KitPerson[];
  /** "The Sharma family" — the closing signature. */
  signoff: string;
  /** Long names are painted smaller so they never break mid-word. */
  titleSize: "l" | "m" | "s";
}

export function toToranModel(site: ViewableSite): ToranModel {
  const kit = toKitModel(site);
  const plate: KitPerson[] = kit.hosts.length > 0 ? kit.hosts : kit.pair ? [{ name: `${kit.pair[0]} & ${kit.pair[1]}` }] : [];
  const longest = Math.max(...kit.title.split(/\s+/).map((w) => w.length));
  const titleSize = kit.title.length > 34 || longest > 12 ? "s" : kit.title.length > 20 || longest > 9 ? "m" : "l";
  return { ...kit, plate, signoff: kit.title, titleSize };
}
