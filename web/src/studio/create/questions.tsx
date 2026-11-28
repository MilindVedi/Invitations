"use client";

import type { InvitationEvent } from "@/lib/api/types";
import { catalogEntry } from "@/templates/catalog";
import { applyPeople, withContent, type StudioDraft } from "../draft";
import { EventFields, InvocationChoice, newEventId, PaletteChoice, PhotoPicker, PhotoStrip, PlusIcon, TextArea, TextInput } from "../fields";
import { occasionInfo } from "../occasions";
import { isValidIso } from "../time";

export type QuestionStep = "people" | "when" | "photo" | "words" | "look";
export const QUESTIONS: QuestionStep[] = ["people", "when", "photo", "words", "look"];

export interface QuestionProps {
  draft: StudioDraft;
  update: (next: StudioDraft) => void;
  photoUrls: Record<string, string>;
  addPhotos: (files: File[]) => Promise<string[]>;
  removePhoto: (id: string) => void;
  photoError: string;
}

/** Whether the owner can move on from a question. Only the first two are required. */
export function canContinue(step: QuestionStep, draft: StudioDraft): boolean {
  if (step === "people") return draft.names[0].trim().length > 0;
  if (step === "when") return draft.content.events.some((e) => e.name.trim() && isValidIso(e.startsAt));
  return true;
}

export function questionTitle(step: QuestionStep, draft: StudioDraft): string {
  const info = occasionInfo(draft.occasion)!;
  switch (step) {
    case "people":
      return info.question;
    case "when":
      return "When and where?";
    case "photo":
      return "Add a photo you love";
    case "words":
      return "A few words for your guests";
    case "look":
      return "Choose the colours";
  }
}

export function Question(props: QuestionProps & { step: QuestionStep }) {
  switch (props.step) {
    case "people":
      return <People {...props} />;
    case "when":
      return <When {...props} />;
    case "photo":
      return <Photo {...props} />;
    case "words":
      return <Words {...props} />;
    case "look":
      return <Look {...props} />;
  }
}

function People({ draft, update }: QuestionProps) {
  const info = occasionInfo(draft.occasion)!;
  const [a, b] = draft.names;
  const setName = (index: 0 | 1, value: string) => {
    const names: [string, string] = index === 0 ? [value, b] : [a, value];
    update(applyPeople(draft, names, draft.milestone));
  };
  return (
    <div className="flex flex-col gap-4">
      <TextInput
        big
        autoFocus
        label={info.nameLabels[0]}
        value={a}
        maxLength={60}
        placeholder={info.namePlaceholders[0]}
        autoComplete="off"
        onChange={(v) => setName(0, v)}
      />
      {info.people === "pair" ? (
        <TextInput
          big
          label={info.nameLabels[1] ?? "And"}
          value={b}
          maxLength={60}
          placeholder={info.namePlaceholders[1]}
          autoComplete="off"
          onChange={(v) => setName(1, v)}
        />
      ) : null}
      {info.milestone ? (
        <TextInput
          label={info.milestone.label}
          value={draft.milestone}
          maxLength={6}
          inputMode="numeric"
          placeholder={info.milestone.placeholder}
          onChange={(v) => update(applyPeople(draft, draft.names, v.replace(/[^\d]/g, "")))}
        />
      ) : null}
      {draft.content.hero.title ? (
        <p className="st-hint">
          Headline: <span className="font-semibold text-(--st-ink)">{draft.content.hero.title}</span> — you can reword it later.
        </p>
      ) : null}
    </div>
  );
}

function When({ draft, update }: QuestionProps) {
  const info = occasionInfo(draft.occasion)!;
  const events: InvitationEvent[] = draft.content.events.length
    ? draft.content.events
    : [{ id: "main", name: info.mainEvent, startsAt: "" }];
  const write = (next: InvitationEvent[]) => update(withContent(draft, { ...draft.content, events: next }));

  return (
    <div className="flex flex-col gap-6">
      {events.map((event, index) => (
        <div key={event.id} className={index > 0 ? "border-t border-[#e6d7c4] pt-6" : undefined}>
          <EventFields
            event={event}
            compact
            onChange={(next) => write(events.map((e) => (e.id === event.id ? next : e)))}
            onRemove={index > 0 ? () => write(events.filter((e) => e.id !== event.id)) : undefined}
          />
        </div>
      ))}
      {events.length < 10 ? (
        <button
          type="button"
          className="st-ghost self-start"
          onClick={() => write([...events, { id: newEventId(), name: "", startsAt: "" }])}
        >
          <PlusIcon /> Add another event
        </button>
      ) : null}
    </div>
  );
}

function Photo({ draft, update, photoUrls, addPhotos, removePhoto, photoError }: QuestionProps) {
  const cover = draft.content.hero.coverMediaId ?? undefined;
  const setContent = (content: StudioDraft["content"]) => update(withContent(draft, content));
  return (
    <div className="flex flex-col gap-6">
      <PhotoPicker
        tall
        label="The main photo"
        url={cover ? photoUrls[cover] : undefined}
        onPick={async (file) => {
          const [id] = await addPhotos([file]);
          if (!id) return;
          if (cover) removePhoto(cover);
          setContent({ ...draft.content, hero: { ...draft.content.hero, coverMediaId: id } });
        }}
        onClear={() => {
          if (cover) removePhoto(cover);
          setContent({ ...draft.content, hero: { ...draft.content.hero, coverMediaId: null } });
        }}
      />
      <PhotoStrip
        label="More photos for the gallery (optional)"
        photos={draft.content.gallery.map((id) => ({ id, url: photoUrls[id] }))}
        onAdd={async (files) => {
          const ids = await addPhotos(files);
          setContent({ ...draft.content, gallery: [...draft.content.gallery, ...ids].slice(0, 100) });
        }}
        onRemove={(id) => {
          removePhoto(id);
          setContent({ ...draft.content, gallery: draft.content.gallery.filter((g) => g !== id) });
        }}
        hint="Photos stay on this device until you save — then they’re uploaded to your invitation."
      />
      {photoError ? <p className="st-error">{photoError}</p> : null}
    </div>
  );
}

function Words({ draft, update }: QuestionProps) {
  const hero = draft.content.hero;
  const setContent = (content: StudioDraft["content"]) => update(withContent(draft, content));
  return (
    <div className="flex flex-col gap-6">
      <TextArea
        label="Your message"
        value={draft.content.message ?? ""}
        maxLength={3000}
        rows={5}
        hint="We started you off — keep it, or make it yours."
        onChange={(v) => setContent({ ...draft.content, message: v })}
      />
      <TextInput
        label="The line under your names"
        value={hero.subtitle ?? ""}
        maxLength={200}
        onChange={(v) => setContent({ ...draft.content, hero: { ...hero, subtitle: v } })}
      />
      <InvocationChoice value={hero.invocation} onChange={(v) => setContent({ ...draft.content, hero: { ...hero, invocation: v } })} />
    </div>
  );
}

function Look({ draft, update }: QuestionProps) {
  const meta = catalogEntry(draft.templateKey)?.meta;
  if (!meta) return null;
  return (
    <PaletteChoice
      palettes={meta.palettes}
      value={draft.content.theme.palette}
      onChange={(palette) => update(withContent(draft, { ...draft.content, theme: { ...draft.content.theme, palette } }))}
    />
  );
}
