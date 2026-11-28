"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import type { InvitationEvent } from "@/lib/api/types";
import type { PaletteOption } from "@/templates/kit/types";
import { joinIst, splitIst, todayIst } from "./time";

/* ---------- basics ---------- */

export function Field({ label, hint, children, id }: { label: string; hint?: ReactNode; children: ReactNode; id: string }) {
  return (
    <div>
      <label className="st-label" htmlFor={id}>
        {label}
      </label>
      {children}
      {hint ? <p className="st-hint">{hint}</p> : null}
    </div>
  );
}

type InputProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: ReactNode;
  maxLength?: number;
  type?: "text" | "tel" | "url" | "email" | "date" | "time" | "number" | "password";
  big?: boolean;
  autoFocus?: boolean;
  autoComplete?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  min?: string;
};

export function TextInput({ label, value, onChange, hint, big, ...rest }: InputProps) {
  const id = useId();
  return (
    <Field label={label} hint={hint} id={id}>
      <input
        id={id}
        className={`st-input${big ? " st-input-big" : ""}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        type={rest.type ?? "text"}
        {...rest}
      />
    </Field>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  placeholder,
  hint,
  maxLength,
  rows = 4,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: ReactNode;
  maxLength?: number;
  rows?: number;
}) {
  const id = useId();
  return (
    <Field label={label} hint={hint} id={id}>
      <textarea
        id={id}
        className="st-input"
        rows={rows}
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </Field>
  );
}

export function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <label htmlFor={id} className="st-label !mb-0">
          {label}
        </label>
        {hint ? <p className="st-hint !mt-0.5">{hint}</p> : null}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className="relative mt-0.5 h-7 w-12 shrink-0 rounded-full transition-colors duration-200"
        style={{ background: checked ? "var(--st-marigold-ink)" : "#d9c9b6" }}
      >
        <span
          className="absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200"
          style={{ transform: checked ? "translateX(1.25rem)" : "none", transitionTimingFunction: "var(--st-ease-out)" }}
        />
      </button>
    </div>
  );
}

/* ---------- photos ---------- */

export function PhotoPicker({
  label,
  url,
  onPick,
  onClear,
  busy,
  tall,
}: {
  label: string;
  url?: string;
  onPick: (file: File) => void;
  onClear?: () => void;
  busy?: boolean;
  tall?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div>
      <p className="st-label">{label}</p>
      <div className="flex items-end gap-4">
        <button
          type="button"
          onClick={() => input.current?.click()}
          className="st-tile grid shrink-0 place-items-center border border-dashed border-[#d6c3ad] bg-[#fffaf2]"
          style={{ width: tall ? "9rem" : "7rem", height: tall ? "12rem" : "7rem" }}
          aria-label={url ? `Change ${label.toLowerCase()}` : `Add ${label.toLowerCase()}`}
        >
          {url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt="" />
          ) : (
            <span className="flex flex-col items-center gap-1 px-2 text-center text-sm text-(--st-ink-soft)">
              <PlusIcon />
              {busy ? "Uploading…" : "Add a photo"}
            </span>
          )}
        </button>
        <div className="flex flex-col items-start gap-1 pb-1">
          {url ? (
            <button type="button" className="st-quiet" onClick={() => input.current?.click()}>
              Change
            </button>
          ) : null}
          {url && onClear ? (
            <button type="button" className="st-quiet" onClick={onClear}>
              Remove
            </button>
          ) : null}
        </div>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onPick(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}

export function PhotoStrip({
  label,
  photos,
  onAdd,
  onRemove,
  busy,
  hint,
}: {
  label: string;
  photos: { id: string; url?: string }[];
  onAdd: (files: File[]) => void;
  onRemove: (id: string) => void;
  busy?: boolean;
  hint?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div>
      <p className="st-label">{label}</p>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {photos.map((photo) => (
          <div key={photo.id} className="relative aspect-square overflow-hidden rounded-xl bg-(--st-ivory-deep)">
            {photo.url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo.url} alt="" className="h-full w-full object-cover" />
            ) : null}
            <button
              type="button"
              onClick={() => onRemove(photo.id)}
              className="absolute top-1 right-1 grid h-8 w-8 place-items-center rounded-full bg-[rgb(35_18_42/0.75)] text-white"
              aria-label="Remove photo"
            >
              <CloseIcon />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => input.current?.click()}
          className="grid aspect-square place-items-center rounded-xl border border-dashed border-[#d6c3ad] bg-[#fffaf2] text-sm text-(--st-ink-soft)"
        >
          <span className="flex flex-col items-center gap-1">
            <PlusIcon />
            {busy ? "Uploading…" : "Add"}
          </span>
        </button>
      </div>
      {hint ? <p className="st-hint">{hint}</p> : null}
      <input
        ref={input}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          if (files.length) onAdd(files);
          e.target.value = "";
        }}
      />
    </div>
  );
}

/* ---------- design choices ---------- */

export function PaletteChoice({ palettes, value, onChange }: { palettes: PaletteOption[]; value?: string; onChange: (key: string) => void }) {
  const current = value && palettes.some((p) => p.key === value) ? value : palettes[0]?.key;
  return (
    <div role="radiogroup" aria-label="Colours" className="grid gap-2">
      {palettes.map((palette) => (
        <button
          key={palette.key}
          type="button"
          role="radio"
          aria-checked={palette.key === current}
          className="st-swatch"
          onClick={() => onChange(palette.key)}
        >
          <span className="st-swatch-dots" aria-hidden="true">
            {palette.swatch.map((colour) => (
              <span key={colour} style={{ background: colour }} />
            ))}
          </span>
          <span className="font-semibold text-(--st-ink)">{palette.label}</span>
        </button>
      ))}
    </div>
  );
}

const INVOCATIONS = [
  { value: "॥ श्री गणेशाय नमः ॥", lang: "hi" },
  { value: "ੴ ਸਤਿ ਨਾਮੁ", lang: "pa" },
  { value: "ஸ்ரீ ராம ஜெயம்", lang: "ta" },
  { value: "Bismillah", lang: "en" },
  { value: "With God’s grace", lang: "en" },
];

export function InvocationChoice({ value, onChange }: { value?: string; onChange: (value: string | undefined) => void }) {
  const id = useId();
  const preset = INVOCATIONS.some((i) => i.value === value);
  const [custom, setCustom] = useState(!preset && Boolean(value));
  return (
    <div>
      <p className="st-label" id={id}>
        An opening line <span className="font-normal text-(--st-ink-soft)">(optional)</span>
      </p>
      <div className="flex flex-wrap gap-2" role="group" aria-labelledby={id}>
        <button type="button" className="st-chip" aria-pressed={!value && !custom} onClick={() => (setCustom(false), onChange(undefined))}>
          None
        </button>
        {INVOCATIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            lang={option.lang}
            className="st-chip"
            aria-pressed={value === option.value}
            onClick={() => (setCustom(false), onChange(option.value))}
          >
            {option.value}
          </button>
        ))}
        <button type="button" className="st-chip" aria-pressed={custom} onClick={() => setCustom(true)}>
          Write my own
        </button>
      </div>
      {custom ? (
        <input
          className="st-input mt-3"
          aria-label="Your opening line"
          value={value ?? ""}
          maxLength={120}
          placeholder="Om Shri Ganeshaya Namah"
          onChange={(e) => onChange(e.target.value || undefined)}
        />
      ) : null}
    </div>
  );
}

/* ---------- events ---------- */

/**
 * One event. Date and time are typed separately in India time and only
 * written to the event once both are valid — a half-typed date never reaches
 * the saved content.
 */
export function EventFields({
  event,
  onChange,
  onRemove,
  compact,
}: {
  event: InvitationEvent;
  onChange: (event: InvitationEvent) => void;
  onRemove?: () => void;
  compact?: boolean;
}) {
  const start = splitIst(event.startsAt);
  const end = splitIst(event.endsAt);
  const [date, setDate] = useState(start.date);
  const [time, setTime] = useState(start.time);
  const [endTime, setEndTime] = useState(end.time);
  const [more, setMore] = useState(Boolean(event.address || event.dressCode || event.notes || event.mapUrl || event.endsAt));

  function writeTimes(nextDate: string, nextTime: string, nextEnd: string) {
    const startsAt = joinIst(nextDate, nextTime);
    const endsAt = nextEnd ? joinIst(nextDate, nextEnd) : undefined;
    onChange({
      ...event,
      startsAt: startsAt ?? event.startsAt,
      endsAt: startsAt && endsAt && Date.parse(endsAt) > Date.parse(startsAt) ? endsAt : undefined,
    });
  }

  const set = <K extends keyof InvitationEvent>(key: K, value: InvitationEvent[K]) => onChange({ ...event, [key]: value });
  const missingTime = !joinIst(date, time);

  return (
    <div className="flex flex-col gap-4">
      <TextInput label="What is it called?" value={event.name} onChange={(v) => set("name", v)} maxLength={120} placeholder="Ring Ceremony" />
      <div className="st-field-row">
        <TextInput
          label="Date"
          type="date"
          value={date}
          min={todayIst()}
          onChange={(v) => {
            setDate(v);
            writeTimes(v, time, endTime);
          }}
        />
        <TextInput
          label="Starts at"
          type="time"
          value={time}
          onChange={(v) => {
            setTime(v);
            writeTimes(date, v, endTime);
          }}
        />
      </div>
      {missingTime && (date || time) ? <p className="st-hint !mt-[-0.5rem]">Add both the date and the time — guests see India time.</p> : null}
      <TextInput label="Venue" value={event.venueName ?? ""} onChange={(v) => set("venueName", v || undefined)} maxLength={200} placeholder="Name of the venue" />
      {compact && !more ? (
        <button type="button" className="st-quiet self-start" onClick={() => setMore(true)}>
          Address, dress code and more
        </button>
      ) : (
        <>
          <TextInput label="Address" value={event.address ?? ""} onChange={(v) => set("address", v || undefined)} maxLength={500} placeholder="Street, area, city" />
          <div className="st-field-row">
            <TextInput
              label="Ends at (optional)"
              type="time"
              value={endTime}
              onChange={(v) => {
                setEndTime(v);
                writeTimes(date, time, v);
              }}
            />
            <TextInput label="Dress code (optional)" value={event.dressCode ?? ""} onChange={(v) => set("dressCode", v || undefined)} maxLength={200} placeholder="Traditional" />
          </div>
          <TextInput
            label="Google Maps link (optional)"
            type="url"
            value={event.mapUrl ?? ""}
            onChange={(v) => set("mapUrl", v.trim() || undefined)}
            maxLength={2000}
            placeholder="https://maps.app.goo.gl/…"
            hint="Without one, guests get directions to the venue and address."
          />
          <TextArea label="A note for guests (optional)" value={event.notes ?? ""} onChange={(v) => set("notes", v || undefined)} maxLength={1000} rows={2} />
        </>
      )}
      {onRemove ? (
        <button type="button" className="st-quiet self-start !text-(--st-danger)" onClick={onRemove}>
          Remove this event
        </button>
      ) : null}
    </div>
  );
}

export function newEventId(): string {
  return `e-${Math.random().toString(36).slice(2, 10)}`;
}

/* ---------- icons ---------- */

export function PlusIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function CloseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function EyeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M1.5 10S4.5 4 10 4s8.5 6 8.5 6-3 6-8.5 6S1.5 10 1.5 10Z" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="10" cy="10" r="2.6" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function BackIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M12.5 4.5 7 10l5.5 5.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ReplayIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M4 10a6 6 0 1 0 1.8-4.3M4 3.5v3h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
