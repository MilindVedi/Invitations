"use client";

import { AnimatePresence, motion, MotionConfig } from "motion/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { Occasion } from "@/lib/api/types";
import { catalogEntry } from "@/templates/catalog";
import { applyPeople, clearDraft, loadDraft, localPhotoIds, newDraft, previewSite, saveDraft, type StudioDraft } from "../draft";
import { BackIcon, CloseIcon, EyeIcon, ReplayIcon } from "../fields";
import { LiveFrame } from "../live-frame";
import { occasionInfo } from "../occasions";
import { clearPhotos, deletePhoto, loadPhoto, savePhoto } from "../photo-store";
import { OccasionStep, TemplateStep } from "./pick-steps";
import { canContinue, Question, QUESTIONS, questionTitle, type QuestionStep } from "./questions";
import { SaveStep } from "./save-step";

type Step = "occasion" | "template" | QuestionStep | "save";
const FLOW: Step[] = [...QUESTIONS, "save"];
const MAX_PHOTO_MB = 8;
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

const SAMPLE_WORDS: Record<string, string> = {
  names: "names",
  cover: "photo",
  gallery: "gallery",
  story: "story",
  people: "family",
  contacts: "contacts",
  events: "events",
};

/**
 * /create — the guided way in. Occasion → design → five short questions with
 * the invitation updating live beside them → save (sign up or in) → editor.
 * The draft lives in this browser until it is saved, so nobody has to sign up
 * before seeing their invitation.
 */
export function CreateStudio() {
  const router = useRouter();
  const params = useSearchParams();
  const requested = (params.get("step") ?? "occasion") as Step;
  const occasionParam = params.get("occasion") as Occasion | null;

  const [draft, setDraft] = useState<StudioDraft | null>(() => loadDraft());
  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({});
  const [photoError, setPhotoError] = useState("");
  const [direction, setDirection] = useState(1);
  const [sheet, setSheet] = useState(false);
  const [replay, setReplay] = useState(0);
  // The opening plays on the first question and on the last; while editing details the preview shows the inside.
  const [showOpening, setShowOpening] = useState(true);
  const replayOpening = () => {
    setShowOpening(true);
    setReplay((r) => r + 1);
  };

  // Photos chosen earlier (before a reload or the Google round trip) come back from this browser's storage.
  useEffect(() => {
    if (!draft) return;
    let cancelled = false;
    const ids = localPhotoIds(draft.content);
    void Promise.all(ids.map(async (id) => [id, await loadPhoto(id)] as const)).then((entries) => {
      if (cancelled) return;
      const urls: Record<string, string> = {};
      for (const [id, file] of entries) if (file) urls[id] = URL.createObjectURL(file);
      setPhotoUrls((current) => ({ ...urls, ...current }));
    });
    return () => {
      cancelled = true;
    };
    // Only on arrival: later photos add their own URLs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const step: Step = (FLOW as string[]).includes(requested) && !draft ? "occasion" : requested;
  const occasion = (occasionParam && occasionInfo(occasionParam) ? occasionParam : draft?.occasion) ?? null;

  function go(next: Step, extra: Record<string, string> = {}) {
    const from = FLOW.indexOf(step as never);
    const to = FLOW.indexOf(next as never);
    setDirection(to >= from ? 1 : -1);
    setShowOpening(next === "people" || next === "save");
    router.push(`/create?${new URLSearchParams({ step: next, ...extra }).toString()}`);
  }

  function update(next: StudioDraft) {
    setDraft(next);
    saveDraft(next);
  }

  async function addPhotos(files: File[]): Promise<string[]> {
    setPhotoError("");
    const ids: string[] = [];
    for (const file of files) {
      if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
        setPhotoError("Use a JPEG, PNG or WebP photo.");
        continue;
      }
      if (file.size > MAX_PHOTO_MB * 1024 * 1024) {
        setPhotoError(`Choose photos under ${MAX_PHOTO_MB} MB.`);
        continue;
      }
      try {
        const id = await savePhoto(file);
        const url = URL.createObjectURL(file);
        setPhotoUrls((current) => ({ ...current, [id]: url }));
        ids.push(id);
      } catch {
        setPhotoError("This browser would not keep the photo. Try again, or add photos after saving.");
      }
    }
    return ids;
  }

  function removePhoto(id: string) {
    void deletePhoto(id);
    setPhotoUrls((current) => {
      if (current[id]) URL.revokeObjectURL(current[id]);
      const { [id]: _removed, ...rest } = current;
      void _removed;
      return rest;
    });
  }

  function chooseTemplate(templateKey: string) {
    if (!occasion) return;
    if (draft && draft.occasion === occasion) {
      const palettes = catalogEntry(templateKey)?.meta.palettes ?? [];
      const keep = palettes.some((p) => p.key === draft.content.theme.palette);
      update({
        ...draft,
        templateKey,
        content: { ...draft.content, theme: { ...draft.content.theme, palette: keep ? draft.content.theme.palette : palettes[0]?.key } },
        updatedAt: Date.now(),
      });
    } else {
      if (draft) void clearPhotos();
      update(newDraft(occasion, templateKey));
    }
    go("people");
  }

  function startOver() {
    clearDraft();
    void clearPhotos();
    setDraft(null);
    setPhotoUrls({});
  }

  const preview = useMemo(
    () =>
      draft
        ? previewSite({ templateKey: draft.templateKey, occasion: draft.occasion, content: draft.content, media: photoUrls, withSamples: true })
        : null,
    [draft, photoUrls],
  );

  return (
    <MotionConfig reducedMotion="user">
      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-8">
        <Link href="/" className="st-display text-[1.35rem] text-(--st-ivory)">
          WelcomeMe
        </Link>
        {(FLOW as string[]).includes(step) ? (
          <ol className="st-beads" aria-label={`Question ${FLOW.indexOf(step as never) + 1} of ${FLOW.length}`}>
            {FLOW.map((s, i) => (
              <li
                key={s}
                className="st-bead"
                data-state={i < FLOW.indexOf(step as never) ? "done" : i === FLOW.indexOf(step as never) ? "current" : "todo"}
              />
            ))}
          </ol>
        ) : (
          <Link href="/dashboard" className="st-quiet st-quiet-night text-sm">
            My invitations
          </Link>
        )}
      </header>

      {step === "occasion" ? (
        <OccasionStep
          draft={draft}
          onPick={(o) => go("template", { occasion: o })}
          onResume={() => go(draft && canContinue("when", draft) ? "look" : "people")}
          onStartOver={startOver}
        />
      ) : step === "template" && occasion ? (
        <TemplateStep
          occasion={occasion}
          currentKey={draft?.occasion === occasion ? draft.templateKey : undefined}
          onBack={() => go("occasion")}
          onChoose={chooseTemplate}
        />
      ) : draft && preview && (FLOW as string[]).includes(step) ? (
        <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-28 sm:px-8 lg:grid-cols-[minmax(0,34rem)_minmax(0,1fr)] lg:pb-10">
          <section className="min-w-0 pt-2 lg:pt-6">
            <AnimatePresence mode="wait" initial={false} custom={direction}>
              <motion.div
                key={step}
                custom={direction}
                initial={{ opacity: 0, x: 24 * direction, filter: "blur(4px)" }}
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, x: -24 * direction, filter: "blur(4px)" }}
                transition={{ duration: 0.24, ease: EASE_OUT }}
                className="st-card p-6 sm:p-9"
              >
                <h1 className="st-display st-question text-balance text-(--st-ink)">
                  {step === "save" ? "Your invitation is ready" : questionTitle(step as QuestionStep, draft)}
                </h1>
                <div className="mt-7">
                  {step === "save" ? (
                    <SaveStep draft={draft} />
                  ) : (
                    <Question
                      step={step as QuestionStep}
                      draft={draft}
                      update={update}
                      photoUrls={photoUrls}
                      addPhotos={addPhotos}
                      removePhoto={removePhoto}
                      photoError={photoError}
                    />
                  )}
                </div>
                <nav className="mt-9 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    className="st-quiet"
                    onClick={() => {
                      const i = FLOW.indexOf(step as never);
                      if (i === 0) go("template", { occasion: draft.occasion });
                      else go(FLOW[i - 1]);
                    }}
                  >
                    <BackIcon /> Back
                  </button>
                  {step !== "save" ? (
                    <button
                      type="button"
                      className="st-btn min-w-[9rem]"
                      disabled={!canContinue(step as QuestionStep, draft)}
                      onClick={() => {
                        if (step === "people") update(applyPeople(draft, draft.names, draft.milestone));
                        go(FLOW[FLOW.indexOf(step as never) + 1]);
                      }}
                    >
                      {step === "photo" && !draft.content.hero.coverMediaId ? "Skip for now" : "Continue"}
                    </button>
                  ) : null}
                </nav>
              </motion.div>
            </AnimatePresence>
            {step !== "save" ? (
              <p className="st-mist mt-5 px-2 text-sm">
                Designing in <span className="font-semibold text-(--st-ivory)">{catalogEntry(draft.templateKey)?.meta.name}</span>.{" "}
                <button type="button" className="st-quiet st-quiet-night !min-h-0 text-sm" onClick={() => go("template", { occasion: draft.occasion })}>
                  Change design
                </button>
              </p>
            ) : null}
          </section>

          <aside className="relative hidden h-[calc(100dvh-6rem)] min-h-[34rem] lg:sticky lg:top-4 lg:flex lg:flex-col">
            <div className="st-lamp left-1/2 top-[45%] -translate-x-1/2 -translate-y-1/2" />
            <motion.div
              className="relative min-h-0 flex-1"
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE_OUT }}
            >
              <LiveFrame site={preview.site} replay={replay} maxScale={0.92} skipIntro={!showOpening} />
            </motion.div>
            <PreviewFooter samples={preview.samples} onReplay={replayOpening} />
          </aside>
        </div>
      ) : (
        <OccasionStep draft={draft} onPick={(o) => go("template", { occasion: o })} onResume={() => go("people")} onStartOver={startOver} />
      )}

      {draft && preview && (FLOW as string[]).includes(step) ? (
        <>
          <button
            type="button"
            className="st-btn fixed right-4 bottom-4 z-40 shadow-[0_12px_30px_-10px_rgb(0_0_0/0.6)] lg:hidden"
            onClick={() => setSheet(true)}
          >
            <EyeIcon /> See it live
          </button>
          <AnimatePresence>
            {sheet ? (
              <motion.div
                className="st-sheet lg:hidden"
                role="dialog"
                aria-modal="true"
                aria-label="Your invitation, live"
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ duration: 0.42, ease: [0.32, 0.72, 0, 1] }}
              >
                <div className="flex items-center justify-between px-4 py-3">
                  <button type="button" className="st-ghost" onClick={() => setSheet(false)} autoFocus>
                    <CloseIcon /> Back to editing
                  </button>
                  <button type="button" className="st-ghost" onClick={replayOpening} aria-label="Play the opening again">
                    <ReplayIcon />
                  </button>
                </div>
                {preview.samples.length ? <SampleNote samples={preview.samples} /> : null}
                <div className="relative min-h-0 flex-1 px-2 pb-2">
                  <LiveFrame site={preview.site} replay={replay} skipIntro={!showOpening} bare />
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </>
      ) : null}
    </MotionConfig>
  );
}

function PreviewFooter({ samples, onReplay }: { samples: string[]; onReplay: () => void }) {
  return (
    <div className="relative flex flex-col items-center gap-2 pt-3">
      <button type="button" className="st-ghost !min-h-10 text-sm" onClick={onReplay}>
        <ReplayIcon /> Play the opening again
      </button>
      {samples.length ? <SampleNote samples={samples} /> : null}
    </div>
  );
}

function SampleNote({ samples }: { samples: string[] }) {
  const words = [...new Set(samples.map((s) => SAMPLE_WORDS[s]).filter(Boolean))];
  if (!words.length) return null;
  const list = words.length === 1 ? words[0] : `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;
  return (
    <p className="st-mist max-w-sm px-4 pb-2 text-center text-[0.85rem]">
      The {list} you see {words.length === 1 ? "is a sample" : "are samples"} until you add your own — you can do that now or after saving.
    </p>
  );
}
