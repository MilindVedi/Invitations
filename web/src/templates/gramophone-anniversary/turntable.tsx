import type { CSSProperties } from "react";
import { COPY } from "./config";
import type { GramophoneModel } from "./model";

/**
 * The turntable, seen from above, and the LP in its sleeve. Pure markup —
 * player.tsx publishes the stage and gramophone.css moves the parts.
 *
 * Geometry lives in one 1000 × 1080 box (the stage's aspect ratio):
 * platter and record centred at (470, 520), record radius 370, tonearm
 * pivot at (905, 130), stylus 640 below it. At 16° the stylus sits in the
 * lead-in groove; at −2° it rests off the record on its post.
 */
export function Turntable({ model }: { model: GramophoneModel }) {
  return (
    <div className="gm-stage" aria-hidden="true">
      <div className="gm-plinth">
        <span className="gm-post" />
        <span className="gm-knob">
          <span>33</span>
          <span>45</span>
        </span>
        <span className="gm-pilot" />
      </div>
      <div className="gm-platter">
        <span className="gm-platter-spin" />
      </div>
      <div className="gm-disc-slot">
        <div className="gm-disc-drop">
          <div className="gm-disc">
            <Label model={model} />
          </div>
          <span className="gm-sheen" />
        </div>
      </div>
      <div className="gm-arm">
        <div className="gm-arm-lift">
          <Tonearm />
        </div>
      </div>
      <Sleeve model={model} />
    </div>
  );
}

/** The centre label: names above the spindle, the years below. Turns with the record. */
function Label({ model }: { model: GramophoneModel }) {
  const lines = model.labelLines;
  const last = lines.length === 2 ? 86 : 84;
  const baselines = lines.length === 2 ? [last - lines[1].size * 1.02, last] : [last];
  const years = model.yearsLine;
  const arcId = model.slug.replace(/[^a-z0-9]/gi, "");
  return (
    <svg className="gm-label" viewBox="0 0 200 200">
      <defs>
        <path id={`gm-arc-top-${arcId}`} d="M 22 100 A 78 78 0 0 1 178 100" />
        <path id={`gm-arc-bottom-${arcId}`} d="M 18 100 A 82 82 0 0 0 182 100" />
      </defs>
      <circle cx="100" cy="100" r="100" className="gm-label-paper" />
      <circle cx="100" cy="100" r="93" className="gm-label-ring" />
      <text className="gm-label-small" textAnchor="middle">
        <textPath href={`#gm-arc-top-${arcId}`} startOffset="50%">
          {COPY.labelSide}
        </textPath>
      </text>
      {lines.map((line, i) => (
        <text key={i} x="100" y={baselines[i]} textAnchor="middle" className="gm-label-title" style={{ fontSize: line.size } as CSSProperties}>
          {line.text}
        </text>
      ))}
      {years ? (
        <text x="100" y="130" textAnchor="middle" className="gm-label-years">
          {years}
        </text>
      ) : null}
      <text className="gm-label-small" textAnchor="middle">
        <textPath href={`#gm-arc-bottom-${arcId}`} startOffset="50%">
          {COPY.labelSpeed}
        </textPath>
      </text>
      <text x="152" y="103" textAnchor="middle" className="gm-label-tiny">
        {COPY.labelCatalogue}
      </text>
      <text x="48" y="104" textAnchor="middle" className="gm-label-side">
        A
      </text>
      <circle cx="100" cy="100" r="4.2" className="gm-spindle" />
    </svg>
  );
}

function Tonearm() {
  return (
    <svg viewBox="0 0 1000 1080" className="gm-arm-svg">
      {/* Counterweight behind the pivot. */}
      <rect x="878" y="18" width="54" height="78" rx="10" className="gm-metal-dark" />
      <rect x="884" y="26" width="42" height="8" rx="3" className="gm-metal-line" />
      {/* Tube, with its shadow on the plinth. */}
      <path d="M 917 142 L 917 690 L 905 782" className="gm-arm-shadow" />
      <path d="M 905 130 L 905 680 L 893 770" className="gm-arm-tube" />
      {/* Headshell and cartridge. */}
      <path d="M 880 676 L 930 676 L 920 742 L 884 778 L 868 770 Z" className="gm-metal-dark" />
      <rect x="872" y="716" width="28" height="44" rx="4" transform="rotate(8 886 738)" className="gm-cartridge" />
      <path d="M 930 690 L 962 702" className="gm-finger" />
      {/* Pivot. */}
      <circle cx="905" cy="130" r="56" className="gm-metal" />
      <circle cx="905" cy="130" r="30" className="gm-metal-dark" />
      <circle cx="905" cy="130" r="9" className="gm-metal" />
    </svg>
  );
}

/** The LP's front: typeset like a ’70s film-songs sleeve. */
function Sleeve({ model }: { model: GramophoneModel }) {
  const [first, second] = model.names;
  return (
    <div className="gm-sleeve">
      <div className="gm-sleeve-art">
        <span className="gm-sleeve-rays" />
        <p className="gm-sleeve-corner">{COPY.sleeveCorner}</p>
        {model.milestoneNumber ? (
          <p className="gm-sleeve-roundel">
            <span className="gm-display">{model.milestoneNumber}</span>
            <span>{model.milestoneNumber === "1" ? "year" : "years"}</span>
          </p>
        ) : null}
        <p className="gm-sleeve-names gm-display" style={{ "--len": model.longestWord } as CSSProperties}>
          <span>{first}</span>
          {second ? (
            <>
              <span className="gm-sleeve-and">&amp;</span>
              <span>{second}</span>
            </>
          ) : null}
        </p>
        {model.yearsLine ? <p className="gm-sleeve-years">{model.yearsLine}</p> : null}
      </div>
    </div>
  );
}

/** A cover photo printed as an album front, a record peeking out of it. */
export function CoverSleeve({ src, alt }: { src: string; alt: string }) {
  return (
    <figure className="gm-cover">
      <span className="gm-cover-disc" aria-hidden="true" />
      <span className="gm-cover-sleeve">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} decoding="async" />
      </span>
    </figure>
  );
}
