import { createElement, type ComponentType, type ReactElement } from "react";
import { catalogEntry } from "./catalog";
import type { TemplateProps, ViewableSite } from "./kit/types";
import { PlaceholderTemplate } from "./placeholder";
import { AnguthiEngagement } from "./anguthi-engagement";
import { BalloonPop } from "./balloon-birthday";
import { BanarasiWedding } from "./banarasi-wedding";
import { BandhaniEngagement } from "./bandhani-engagement";
import { BanyanAnniversary } from "./banyan-anniversary";
import { CinemaAnniversary } from "./cinema-anniversary";
import { CrayonBirthday } from "./crayon-birthday";
import { DiyaCelebration } from "./diya-celebration";
import { ChitthiOther } from "./chitthi-other";
import { PatangOther } from "./patang-other";
import { TicketOther } from "./ticket-other";
import { RadioOther } from "./radio-other";
import { GramophoneAnniversary } from "./gramophone-anniversary";
import { InstantEngagement } from "./instant-engagement";
import { KasavuWedding } from "./kasavu-wedding";
import { KolamWedding } from "./kolam-wedding";
import { LullabyBabyShower } from "./lullaby-babyshower";
import { ClotheslineBabyShower } from "./clothesline-babyshower";
import { GodhBabyShower } from "./godh-babyshower";
import { KnitBabyShower } from "./knit-babyshower";
import { ValaikappuBabyShower } from "./valaikappu-babyshower";
import { MehendiEngagement } from "./mehendi-engagement";
import { MilestoneBirthday } from "./milestone-birthday";
import { NeonBirthday } from "./neon-birthday";
import { NoorWedding } from "./noor-wedding";
import { PhulkariWedding } from "./phulkari-wedding";
import { ScratchBirthday } from "./scratch-birthday";
import { TaareAnniversary } from "./taare-anniversary";
import { ToranHousewarming } from "./toran-housewarming";
import { ChaabiHousewarming } from "./chaabi-housewarming";
import { NakshaHousewarming } from "./naksha-housewarming";
import { NameplateHousewarming } from "./nameplate-housewarming";
import { UbaalHousewarming } from "./ubaal-housewarming";
import { VarmalaAnniversary } from "./varmala-anniversary";
import { RoyalEngagement } from "./royal-engagement";

export type { TemplateProps, ViewableSite } from "./kit/types";
export type TemplateComponent = ComponentType<TemplateProps>;

/**
 * templateKey (backend `templates.key`) → design. Each template folder
 * exports meta (meta.ts) and demo (demo.ts), listed in catalog.ts, and its
 * component (index.tsx), listed here. Keys without a component render the
 * placeholder.
 */
const COMPONENTS: Record<string, TemplateComponent> = {
  "engagement-royal": RoyalEngagement,
  "engagement-mehendi": MehendiEngagement,
  "engagement-bandhani": BandhaniEngagement,
  "engagement-anguthi": AnguthiEngagement,
  "engagement-instant": InstantEngagement,
  "wedding-kolam": KolamWedding,
  "wedding-phulkari": PhulkariWedding,
  "wedding-kasavu": KasavuWedding,
  "wedding-banarasi": BanarasiWedding,
  "wedding-noor": NoorWedding,
  "birthday-neon": NeonBirthday,
  "birthday-balloons": BalloonPop,
  "birthday-crayon": CrayonBirthday,
  "birthday-milestone": MilestoneBirthday,
  "birthday-scratch": ScratchBirthday,
  "anniversary-cinema": CinemaAnniversary,
  "anniversary-gramophone": GramophoneAnniversary,
  "anniversary-taare": TaareAnniversary,
  "anniversary-banyan": BanyanAnniversary,
  "anniversary-varmala": VarmalaAnniversary,
  "housewarming-toran": ToranHousewarming,
  "housewarming-chaabi": ChaabiHousewarming,
  "housewarming-naksha": NakshaHousewarming,
  "housewarming-nameplate": NameplateHousewarming,
  "housewarming-ubaal": UbaalHousewarming,
  "babyshower-lullaby": LullabyBabyShower,
  "babyshower-clothesline": ClotheslineBabyShower,
  "babyshower-godh": GodhBabyShower,
  "babyshower-knit": KnitBabyShower,
  "babyshower-valaikappu": ValaikappuBabyShower,
  "other-diya": DiyaCelebration,
  "other-chitthi": ChitthiOther,
  "other-patang": PatangOther,
  "other-ticket": TicketOther,
  "other-radio": RadioOther,
};

/** Retired catalogue keys still render a real design, so no site is ever left on the placeholder. */
const ALIASES: Record<string, string> = {
  "engagement-classic": "engagement-royal",
  "wedding-classic": "wedding-phulkari",
  "birthday-classic": "birthday-balloons",
};

export function templateComponentFor(templateKey: string): TemplateComponent {
  return COMPONENTS[templateKey] ?? COMPONENTS[ALIASES[templateKey] ?? ""] ?? PlaceholderTemplate;
}

export function renderTemplate(site: ViewableSite, options: { preview?: boolean; skipIntro?: boolean } = {}): ReactElement {
  return createElement(templateComponentFor(site.templateKey), { site, preview: options.preview, skipIntro: options.skipIntro });
}

/** Sample site for /templates/<key>/preview — the "see it before you choose it" page. */
export function demoSiteFor(templateKey: string): ViewableSite | null {
  return COMPONENTS[templateKey] ? (catalogEntry(templateKey)?.demo() ?? null) : null;
}
