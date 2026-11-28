"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import type { Occasion } from "@/lib/api/types";
import { CATALOG, catalogEntry, templatesFor } from "@/templates/catalog";
import { BackIcon, CloseIcon } from "../fields";
import { LiveFrame, SampleFrame } from "../live-frame";
import { OCCASIONS, occasionInfo } from "../occasions";
import type { StudioDraft } from "../draft";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

/* ---------- 1. What are we celebrating? ---------- */

export function OccasionStep({
  draft,
  onPick,
  onResume,
  onStartOver,
}: {
  draft: StudioDraft | null;
  onPick: (occasion: Occasion) => void;
  onResume: () => void;
  onStartOver: () => void;
}) {
  const counts = useMemo(() => {
    const map = new Map<Occasion, number>();
    CATALOG.forEach((entry) => map.set(entry.meta.occasion, (map.get(entry.meta.occasion) ?? 0) + 1));
    return map;
  }, []);
  const resumeName = draft?.content.hero.title || occasionInfo(draft?.occasion)?.label;
  const resumeDesign = draft ? catalogEntry(draft.templateKey)?.meta.name : undefined;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-8">
      <h1 className="st-display st-question mt-6 max-w-xl text-balance sm:mt-12">What are we celebrating?</h1>
      <p className="st-mist mt-3 max-w-lg">Pick the occasion, then a design. You’ll see your invitation come to life as you add your details.</p>

      {draft ? (
        <div className="st-panel mt-6 flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <p>
            <span className="st-mist">Pick up where you left off:</span>{" "}
            <span className="font-semibold">{resumeName}</span>
            {resumeDesign ? <span className="st-mist"> in {resumeDesign}</span> : null}
          </p>
          <div className="flex gap-2">
            <button type="button" className="st-ghost" onClick={onStartOver}>
              Start over
            </button>
            <button type="button" className="st-btn" onClick={onResume}>
              Continue
            </button>
          </div>
        </div>
      ) : null}

      <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {OCCASIONS.map((occasion, index) => {
          const count = counts.get(occasion.key) ?? 0;
          return (
            <motion.li
              key={occasion.key}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.05 + index * 0.045, ease: EASE_OUT }}
              className={index === 0 || index === 1 ? "lg:col-span-2" : undefined}
            >
              <button
                type="button"
                disabled={count === 0}
                onClick={() => onPick(occasion.key)}
                className="st-tile flex h-full min-h-[13.5rem] w-full flex-col justify-end p-4 disabled:opacity-60 sm:min-h-[16rem] sm:p-5"
              >
                <motion.span layoutId={`occasion-photo-${occasion.key}`} className="absolute inset-0 -z-[2] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={occasion.photo} alt="" loading={index < 4 ? "eager" : "lazy"} decoding="async" />
                </motion.span>
                <span className="st-display text-[1.6rem] text-(--st-ivory) sm:text-[1.9rem]">{occasion.label}</span>
                <span className="mt-1 text-sm leading-snug text-(--st-ivory)/85">{occasion.line}</span>
                <span className="mt-3 text-xs font-semibold text-(--st-lamp)">
                  {count === 0 ? "Designs coming soon" : count === 1 ? "1 design" : `${count} designs`}
                </span>
              </button>
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}

/* ---------- 2. Choose a design ---------- */

export function TemplateStep({
  occasion,
  currentKey,
  onBack,
  onChoose,
}: {
  occasion: Occasion;
  currentKey?: string;
  onBack: () => void;
  onChoose: (templateKey: string) => void;
}) {
  const info = occasionInfo(occasion)!;
  const templates = templatesFor(occasion);
  const [previewing, setPreviewing] = useState<string | null>(null);

  return (
    <div className="pb-16">
      <div className="relative isolate overflow-hidden">
        <motion.div layoutId={`occasion-photo-${occasion}`} className="absolute inset-0 -z-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={info.photo} alt="" className="h-full w-full object-cover opacity-45" />
        </motion.div>
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(35_18_42/0.35),var(--st-night))]" />
        <div className="mx-auto max-w-6xl px-4 pt-4 pb-8 sm:px-8 sm:pt-8 sm:pb-12">
          <button type="button" className="st-ghost !border-transparent !px-2" onClick={onBack}>
            <BackIcon /> All occasions
          </button>
          <h1 className="st-display st-question mt-4">{info.label}: choose a design</h1>
          <p className="st-mist mt-2 max-w-lg">Each one is shown live, with sample details. Open one to try it the way your guests will.</p>
        </div>
      </div>

      <ul className="mx-auto -mt-2 flex max-w-6xl snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-8 lg:grid-cols-3">
        {templates.map(({ meta }) => (
          <li key={meta.key} className="st-panel flex w-[82vw] max-w-[22rem] shrink-0 snap-center flex-col overflow-hidden sm:w-auto sm:max-w-none">
            <button
              type="button"
              className="relative h-[24rem] w-full overflow-hidden"
              onClick={() => setPreviewing(meta.key)}
              aria-label={`Preview ${meta.name}`}
            >
              <div className="st-lamp left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" />
              <div className="relative h-full w-full p-5">
                <SampleFrame templateKey={meta.key} maxScale={0.48} />
              </div>
            </button>
            <div className="flex flex-1 flex-col gap-3 border-t border-(--st-line) p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="st-display text-[1.55rem]">{meta.name}</h2>
                <span className="st-swatch-dots" aria-hidden="true">
                  {meta.palettes.map((p) => (
                    <span key={p.key} style={{ background: p.swatch[0], borderColor: "var(--st-plum)" }} />
                  ))}
                </span>
              </div>
              <p className="st-mist text-[0.95rem] leading-relaxed">{meta.description}</p>
              <div className="mt-auto flex gap-2 pt-2">
                <button type="button" className="st-ghost flex-1" onClick={() => setPreviewing(meta.key)}>
                  Try it
                </button>
                <button type="button" className="st-btn flex-1" onClick={() => onChoose(meta.key)}>
                  {currentKey === meta.key ? "Keep this one" : "Use this design"}
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <AnimatePresence>
        {previewing ? (
          <TemplatePreview key={previewing} templateKey={previewing} onClose={() => setPreviewing(null)} onChoose={() => onChoose(previewing)} />
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/** A template full size, interactive, with its sample — and its palettes to try. */
function TemplatePreview({ templateKey, onClose, onChoose }: { templateKey: string; onClose: () => void; onChoose: () => void }) {
  const entry = catalogEntry(templateKey)!;
  const [palette, setPalette] = useState(entry.meta.palettes[0]?.key);
  const site = useMemo(() => {
    const demo = entry.demo();
    return { ...demo, content: { ...demo.content, theme: { ...demo.content.theme, palette } } };
  }, [entry, palette]);

  return (
    <motion.div
      className="st-sheet"
      role="dialog"
      aria-modal="true"
      aria-label={`${entry.meta.name} preview`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-8">
        <button type="button" className="st-ghost" onClick={onClose} autoFocus>
          <CloseIcon /> Close
        </button>
        <p className="st-display hidden text-xl sm:block">{entry.meta.name}</p>
        <button type="button" className="st-btn" onClick={onChoose}>
          Use this design
        </button>
      </div>
      <div className="grid min-h-0 flex-1 gap-6 px-2 pb-4 sm:px-8 lg:grid-cols-[1fr_20rem]">
        <motion.div
          className="relative min-h-0"
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.45, ease: EASE_OUT }}
        >
          <div className="st-lamp left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" />
          <LiveFrame site={site} maxScale={0.95} />
        </motion.div>
        <aside className="hidden flex-col gap-4 self-center lg:flex">
          <p className="st-mist leading-relaxed">{entry.meta.description}</p>
          <p className="text-sm font-semibold">Colours</p>
          <div className="flex flex-col gap-2" role="radiogroup" aria-label="Colours">
            {entry.meta.palettes.map((p) => (
              <button
                key={p.key}
                type="button"
                role="radio"
                aria-checked={palette === p.key}
                onClick={() => setPalette(p.key)}
                className="st-ghost !justify-start !rounded-2xl"
                style={palette === p.key ? { borderColor: "var(--st-lamp)" } : undefined}
              >
                <span className="st-swatch-dots" aria-hidden="true">
                  {p.swatch.map((c) => (
                    <span key={c} style={{ background: c, borderColor: "var(--st-night)" }} />
                  ))}
                </span>
                {p.label}
              </button>
            ))}
          </div>
          <p className="st-mist text-sm">Tap the invitation to open it, scroll it, and try the reply form — nothing is sent from a preview.</p>
        </aside>
      </div>
    </motion.div>
  );
}
