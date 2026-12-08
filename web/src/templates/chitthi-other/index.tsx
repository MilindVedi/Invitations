import type { CSSProperties } from "react";
import type { TemplateProps } from "../kit/types";
import { COPY, paletteVars } from "./config";
import { handFont, printFont, textFont } from "./fonts";
import { Letter, LetterCard } from "./letter";
import { toChitthiModel } from "./model";
import { MotionRoot } from "./motion-root";
import { Page } from "./page";
import { Post } from "./stage";
import "./chitthi.css";

/**
 * Chitthi — an invitation sent as an Indian inland letter. See DESIGN.md: the
 * folded card is postmarked with the date and opens along its folds to a
 * handwritten letter; the page below is quiet. All content comes from the
 * site (model.ts); palettes, copy and timing from config.ts.
 */
export function ChitthiOther({ site, preview = false, skipIntro = false }: TemplateProps) {
  const model = toChitthiModel(site);
  const showHero = model.show("hero");
  const hasLetter = showHero || (model.show("message") && Boolean(model.message)) || (model.show("hosts") && model.hosts.length > 0);

  return (
    <Post
      gate={showHero && !skipIntro}
      className={`ch-root ${model.colours.airmail ? "ch-airmail" : ""} ${handFont.variable} ${textFont.variable} ${printFont.variable}`}
      style={paletteVars(model.colours) as CSSProperties}
      hero={hasLetter ? <LetterCard model={model} folded={showHero} letter={(real) => <Letter model={model} real={real} />} /> : null}
    >
      <MotionRoot>
        <Page model={model} preview={preview} />
        <footer className="ch-col pb-10 pt-2">
          {/* The platform's own site — on a guest's subdomain, "/" would be this invitation. */}
          <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.in"} className="ch-made">
            {COPY.madeWith}
          </a>
        </footer>
      </MotionRoot>
    </Post>
  );
}
