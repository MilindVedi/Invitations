import type { Occasion } from "@/lib/api/types";
import type { TemplateMeta, ViewableSite } from "./kit/types";
import { demo as anguthiDemo } from "./anguthi-engagement/demo";
import { meta as anguthiMeta } from "./anguthi-engagement/meta";
import { demo as balloonDemo } from "./balloon-birthday/demo";
import { demo as bandhaniDemo } from "./bandhani-engagement/demo";
import { meta as bandhaniMeta } from "./bandhani-engagement/meta";
import { demo as banarasiDemo } from "./banarasi-wedding/demo";
import { meta as banarasiMeta } from "./banarasi-wedding/meta";
import { meta as balloonMeta } from "./balloon-birthday/meta";
import { demo as banyanDemo } from "./banyan-anniversary/demo";
import { meta as banyanMeta } from "./banyan-anniversary/meta";
import { demo as cinemaDemo } from "./cinema-anniversary/demo";
import { meta as cinemaMeta } from "./cinema-anniversary/meta";
import { demo as crayonDemo } from "./crayon-birthday/demo";
import { meta as crayonMeta } from "./crayon-birthday/meta";
import { demo as diyaDemo } from "./diya-celebration/demo";
import { meta as diyaMeta } from "./diya-celebration/meta";
import { demo as chitthiDemo } from "./chitthi-other/demo";
import { meta as chitthiMeta } from "./chitthi-other/meta";
import { demo as patangDemo } from "./patang-other/demo";
import { meta as patangMeta } from "./patang-other/meta";
import { demo as ticketOtherDemo } from "./ticket-other/demo";
import { meta as ticketOtherMeta } from "./ticket-other/meta";
import { demo as radioDemo } from "./radio-other/demo";
import { meta as radioMeta } from "./radio-other/meta";
import { demo as gramophoneDemo } from "./gramophone-anniversary/demo";
import { meta as gramophoneMeta } from "./gramophone-anniversary/meta";
import { demo as instantDemo } from "./instant-engagement/demo";
import { meta as instantMeta } from "./instant-engagement/meta";
import { demo as kasavuDemo } from "./kasavu-wedding/demo";
import { meta as kasavuMeta } from "./kasavu-wedding/meta";
import { demo as kolamDemo } from "./kolam-wedding/demo";
import { meta as kolamMeta } from "./kolam-wedding/meta";
import { demo as lullabyDemo } from "./lullaby-babyshower/demo";
import { meta as lullabyMeta } from "./lullaby-babyshower/meta";
import { demo as clotheslineDemo } from "./clothesline-babyshower/demo";
import { meta as clotheslineMeta } from "./clothesline-babyshower/meta";
import { demo as godhDemo } from "./godh-babyshower/demo";
import { meta as godhMeta } from "./godh-babyshower/meta";
import { demo as knitDemo } from "./knit-babyshower/demo";
import { meta as knitMeta } from "./knit-babyshower/meta";
import { demo as valaikappuDemo } from "./valaikappu-babyshower/demo";
import { meta as valaikappuMeta } from "./valaikappu-babyshower/meta";
import { demo as milestoneDemo } from "./milestone-birthday/demo";
import { meta as milestoneMeta } from "./milestone-birthday/meta";
import { demo as mehendiDemo } from "./mehendi-engagement/demo";
import { meta as mehendiMeta } from "./mehendi-engagement/meta";
import { demo as neonDemo } from "./neon-birthday/demo";
import { meta as neonMeta } from "./neon-birthday/meta";
import { demo as noorDemo } from "./noor-wedding/demo";
import { meta as noorMeta } from "./noor-wedding/meta";
import { demo as phulkariDemo } from "./phulkari-wedding/demo";
import { meta as phulkariMeta } from "./phulkari-wedding/meta";
import { demo as scratchDemo } from "./scratch-birthday/demo";
import { demo as taareDemo } from "./taare-anniversary/demo";
import { meta as taareMeta } from "./taare-anniversary/meta";
import { meta as scratchMeta } from "./scratch-birthday/meta";
import { demo as nameplateDemo } from "./nameplate-housewarming/demo";
import { meta as nameplateMeta } from "./nameplate-housewarming/meta";
import { demo as nakshaDemo } from "./naksha-housewarming/demo";
import { meta as nakshaMeta } from "./naksha-housewarming/meta";
import { demo as toranDemo } from "./toran-housewarming/demo";
import { meta as toranMeta } from "./toran-housewarming/meta";
import { demo as chaabiDemo } from "./chaabi-housewarming/demo";
import { meta as chaabiMeta } from "./chaabi-housewarming/meta";
import { demo as ubaalDemo } from "./ubaal-housewarming/demo";
import { meta as ubaalMeta } from "./ubaal-housewarming/meta";
import { demo as varmalaDemo } from "./varmala-anniversary/demo";
import { meta as varmalaMeta } from "./varmala-anniversary/meta";
import { royalDemoSite } from "./royal-engagement/demo";
import { meta as royalMeta } from "./royal-engagement/meta";

/**
 * Every template's metadata and sample site — without its component, so the
 * template picker and the editor can list templates and build previews
 * without loading every design. registry.tsx adds the components.
 */
export interface CatalogEntry {
  meta: TemplateMeta;
  demo: () => ViewableSite;
}

export const CATALOG: CatalogEntry[] = [
  { meta: royalMeta, demo: royalDemoSite },
  { meta: mehendiMeta, demo: mehendiDemo },
  { meta: bandhaniMeta, demo: bandhaniDemo },
  { meta: anguthiMeta, demo: anguthiDemo },
  { meta: instantMeta, demo: instantDemo },
  { meta: kolamMeta, demo: kolamDemo },
  { meta: phulkariMeta, demo: phulkariDemo },
  { meta: kasavuMeta, demo: kasavuDemo },
  { meta: banarasiMeta, demo: banarasiDemo },
  { meta: noorMeta, demo: noorDemo },
  { meta: neonMeta, demo: neonDemo },
  { meta: balloonMeta, demo: balloonDemo },
  { meta: crayonMeta, demo: crayonDemo },
  { meta: milestoneMeta, demo: milestoneDemo },
  { meta: scratchMeta, demo: scratchDemo },
  { meta: cinemaMeta, demo: cinemaDemo },
  { meta: gramophoneMeta, demo: gramophoneDemo },
  { meta: taareMeta, demo: taareDemo },
  { meta: banyanMeta, demo: banyanDemo },
  { meta: varmalaMeta, demo: varmalaDemo },
  { meta: toranMeta, demo: toranDemo },
  { meta: chaabiMeta, demo: chaabiDemo },
  { meta: nakshaMeta, demo: nakshaDemo },
  { meta: nameplateMeta, demo: nameplateDemo },
  { meta: ubaalMeta, demo: ubaalDemo },
  { meta: lullabyMeta, demo: lullabyDemo },
  { meta: clotheslineMeta, demo: clotheslineDemo },
  { meta: godhMeta, demo: godhDemo },
  { meta: knitMeta, demo: knitDemo },
  { meta: valaikappuMeta, demo: valaikappuDemo },
  { meta: diyaMeta, demo: diyaDemo },
  { meta: chitthiMeta, demo: chitthiDemo },
  { meta: patangMeta, demo: patangDemo },
  { meta: ticketOtherMeta, demo: ticketOtherDemo },
  { meta: radioMeta, demo: radioDemo },
];

const BY_KEY = new Map(CATALOG.map((entry) => [entry.meta.key, entry]));

export function catalogEntry(templateKey: string): CatalogEntry | undefined {
  return BY_KEY.get(templateKey);
}

export function templatesFor(occasion: Occasion): CatalogEntry[] {
  return CATALOG.filter((entry) => entry.meta.occasion === occasion).sort((a, b) => a.meta.sortOrder - b.meta.sortOrder);
}
