"use client";

import { useId } from "react";
import type { LegalSection } from "@/lib/legal";
import { PlusIcon } from "@/studio/fields";
import { ArrowDownIcon, ArrowUpIcon, TrashIcon } from "./ui";

/** A section while it is being edited: `key` is for React only; `id` is the saved anchor (may be blank until saved). */
export interface EditorSection {
  key: string;
  id: string;
  heading: string;
  body: string;
}

export interface EditorState {
  title: string;
  sections: EditorSection[];
}

let counter = 0;
const nextKey = () => `s${Date.now().toString(36)}${(counter++).toString(36)}`;

export function blankSection(): EditorSection {
  return { key: nextKey(), id: "", heading: "", body: "" };
}

export function toEditorState(title: string, sections: LegalSection[]): EditorState {
  return { title, sections: sections.map((s) => ({ key: nextKey(), id: s.id, heading: s.heading, body: s.body })) };
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
}

/**
 * What the API takes. Each section keeps the anchor it was saved with, so a
 * link to /terms#refunds survives rewording the heading; new sections get one
 * from their heading, made unique.
 */
export function fromEditorState(state: EditorState): { title: string; sections: LegalSection[] } {
  const used = new Set<string>();
  const sections = state.sections.map((s, index) => {
    const base = SLUG.test(s.id) ? s.id : slugify(s.heading) || `section-${index + 1}`;
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);
    return { id, heading: s.heading.trim(), body: s.body.replace(/\r\n?/g, "\n").trim() };
  });
  return { title: state.title.trim(), sections };
}

/** Title and ordered sections; every change goes straight back through `onChange`. */
export function LegalDraftEditor({ value, onChange, disabled }: { value: EditorState; onChange: (next: EditorState) => void; disabled?: boolean }) {
  const titleId = useId();
  const setSection = (index: number, patch: Partial<EditorSection>) =>
    onChange({ ...value, sections: value.sections.map((s, i) => (i === index ? { ...s, ...patch } : s)) });
  const move = (index: number, by: -1 | 1) => {
    const sections = [...value.sections];
    const [moved] = sections.splice(index, 1);
    sections.splice(index + by, 0, moved);
    onChange({ ...value, sections });
  };
  const insertAt = (index: number) => {
    const sections = [...value.sections];
    sections.splice(index, 0, blankSection());
    onChange({ ...value, sections });
  };

  return (
    <fieldset disabled={disabled} className="flex min-w-0 flex-col gap-4">
      <legend className="sr-only">Draft</legend>
      <div className="st-card p-5 sm:p-6">
        <label className="st-label" htmlFor={titleId}>
          Document title
        </label>
        <input id={titleId} className="st-input st-input-big" value={value.title} maxLength={200} onChange={(e) => onChange({ ...value, title: e.target.value })} />
        <details className="mt-4 text-sm text-(--st-ink-soft)">
          <summary className="cursor-pointer font-semibold text-(--st-marigold-ink)">How to format the text</summary>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>A blank line starts a new paragraph; a single line break stays a line break.</li>
            <li>
              Lines starting with <code>- </code> become a bulleted list.
            </li>
            <li>
              Links: <code>[link text](/refund-policy)</code>, <code>[text](https://…)</code>, <code>[email](mailto:…)</code> or{" "}
              <code>[phone](tel:+91…)</code>. Nothing else is turned into a link, and HTML is shown as typed.
            </li>
          </ul>
        </details>
      </div>

      {value.sections.map((section, index) => (
        <SectionCard
          key={section.key}
          index={index}
          count={value.sections.length}
          section={section}
          onChange={(patch) => setSection(index, patch)}
          onMove={(by) => move(index, by)}
          onRemove={() => {
            if (section.body.trim() && !confirm(`Remove section ${index + 1}${section.heading ? `, “${section.heading}”` : ""}? Its text goes with it.`)) return;
            onChange({ ...value, sections: value.sections.filter((_, i) => i !== index) });
          }}
          onInsertAfter={() => insertAt(index + 1)}
        />
      ))}

      {value.sections.length === 0 ? (
        <button type="button" className="st-ghost self-start" onClick={() => insertAt(0)}>
          <PlusIcon /> Add a section
        </button>
      ) : null}
    </fieldset>
  );
}

function SectionCard({
  index,
  count,
  section,
  onChange,
  onMove,
  onRemove,
  onInsertAfter,
}: {
  index: number;
  count: number;
  section: EditorSection;
  onChange: (patch: Partial<EditorSection>) => void;
  onMove: (by: -1 | 1) => void;
  onRemove: () => void;
  onInsertAfter: () => void;
}) {
  const id = useId();
  const n = index + 1;
  return (
    <>
      <div className="st-card flex flex-col gap-4 p-5 sm:p-6" role="group" aria-label={`Section ${n}`}>
        <div className="flex items-center justify-between gap-2">
          <p className="st-display text-lg text-(--st-ink)">Section {n}</p>
          <div className="flex gap-1.5">
            <button type="button" className="st-icon-btn" onClick={() => onMove(-1)} disabled={index === 0} aria-label={`Move section ${n} up`}>
              <ArrowUpIcon />
            </button>
            <button type="button" className="st-icon-btn" onClick={() => onMove(1)} disabled={index === count - 1} aria-label={`Move section ${n} down`}>
              <ArrowDownIcon />
            </button>
            <button type="button" className="st-icon-btn !text-(--st-danger)" onClick={onRemove} aria-label={`Remove section ${n}`}>
              <TrashIcon />
            </button>
          </div>
        </div>
        <div>
          <label className="st-label" htmlFor={`${id}-h`}>
            Heading
          </label>
          <input id={`${id}-h`} className="st-input" value={section.heading} maxLength={200} onChange={(e) => onChange({ heading: e.target.value })} />
          {section.id ? <p className="st-hint">Link to it with #{section.id}</p> : null}
        </div>
        <div>
          <label className="st-label" htmlFor={`${id}-b`}>
            Text
          </label>
          <textarea id={`${id}-b`} className="st-input !min-h-48 font-[inherit]" rows={8} value={section.body} onChange={(e) => onChange({ body: e.target.value })} />
        </div>
      </div>
      <button type="button" className="st-quiet st-quiet-night self-center text-sm" onClick={onInsertAfter}>
        <PlusIcon /> Add a section here
      </button>
    </>
  );
}
