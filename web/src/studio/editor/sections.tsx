"use client";

import type { ReactNode } from "react";
import type { InvitationContent, InvitationEvent, MediaView, Occasion } from "@/lib/api/types";
import { catalogEntry, templatesFor } from "@/templates/catalog";
import type { SectionKey } from "@/templates/kit/types";
import { EventFields, InvocationChoice, newEventId, PaletteChoice, PlusIcon, TextArea, TextInput, Toggle } from "../fields";
import { occasionInfo } from "../occasions";
import { todayIst } from "../time";

/**
 * The editor's sections. Each edits one part of the content and calls
 * `edit` with the whole new content — the editor autosaves it.
 */
export interface SectionProps {
  content: InvitationContent;
  edit: (next: InvitationContent) => void;
}

export function Section({ title, summary, children, defaultOpen }: { title: string; summary?: string; children: ReactNode; defaultOpen?: boolean }) {
  return (
    <details className="st-card group" open={defaultOpen}>
      <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="st-display block text-[1.35rem] text-(--st-ink)">{title}</span>
          {summary ? <span className="st-muted mt-0.5 block text-sm">{summary}</span> : null}
        </span>
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true" className="shrink-0 text-(--st-ink-soft) transition-transform duration-200 group-open:rotate-180">
          <path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </summary>
      <div className="flex flex-col gap-5 px-6 pb-7">{children}</div>
    </details>
  );
}

/* ---------- names ---------- */

export function HeadlineSection({ content, edit, occasion }: SectionProps & { occasion: Occasion }) {
  const hero = content.hero;
  const info = occasionInfo(occasion);
  const setHero = (patch: Partial<InvitationContent["hero"]>) => edit({ ...content, hero: { ...hero, ...patch } });
  return (
    <Section title="Names and headline" summary={hero.title || "Add the names"} defaultOpen>
      <TextInput label="Headline" value={hero.title} maxLength={120} onChange={(v) => setHero({ title: v })} big placeholder="Aditya & Meera" />
      <TextInput label="The line under it" value={hero.subtitle ?? ""} maxLength={200} onChange={(v) => setHero({ subtitle: v })} />
      {info?.milestone ? (
        <TextInput
          label={info.milestone.label}
          value={hero.milestone ?? ""}
          maxLength={24}
          inputMode="numeric"
          placeholder={info.milestone.placeholder}
          onChange={(v) => setHero({ milestone: v || undefined })}
        />
      ) : null}
      <InvocationChoice value={hero.invocation} onChange={(v) => setHero({ invocation: v })} />
    </Section>
  );
}

/* ---------- events ---------- */

export function EventsSection({ content, edit }: SectionProps) {
  const write = (events: InvitationEvent[]) => edit({ ...content, events });
  const summary = content.events.length === 0 ? "No events yet" : content.events.map((e) => e.name).filter(Boolean).join(", ");
  return (
    <Section title="Events" summary={summary}>
      {content.events.map((event, index) => (
        <div key={event.id} className={index > 0 ? "border-t border-[#e6d7c4] pt-6" : undefined}>
          <EventFields
            event={event}
            onChange={(next) => write(content.events.map((e) => (e.id === event.id ? next : e)))}
            onRemove={content.events.length > 1 ? () => write(content.events.filter((e) => e.id !== event.id)) : undefined}
          />
        </div>
      ))}
      {content.events.length < 10 ? (
        <button type="button" className="st-ghost self-start" onClick={() => write([...content.events, { id: newEventId(), name: "", startsAt: "" }])}>
          <PlusIcon /> Add an event
        </button>
      ) : null}
    </Section>
  );
}

/* ---------- photos ---------- */

export interface PhotoProps {
  media: MediaView[];
  upload: (files: File[]) => Promise<MediaView[]>;
  removeMedia: (id: string) => void;
  uploading: boolean;
}

function Thumb({ media, selected, onClick, label }: { media: MediaView; selected?: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      aria-label={label}
      className="relative aspect-square overflow-hidden rounded-xl bg-(--st-ivory-deep) transition-transform duration-150 active:scale-[0.97]"
      style={selected ? { boxShadow: "0 0 0 3px var(--st-marigold-ink)" } : undefined}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={media.url} alt="" loading="lazy" className="h-full w-full object-cover" />
    </button>
  );
}

/** Templates with features.patternPhoto set one photo into the design itself (Phulkari: inside the bagh). */
function PatternPhotoChoice({ content, edit, media }: SectionProps & { media: MediaView[] }) {
  const chosen = content.hero.patternMediaId ?? null;
  const set = (id: string | null) => edit({ ...content, hero: { ...content.hero, patternMediaId: id } });
  return (
    <div className="border-t border-[#e6d7c4] pt-5">
      <p className="st-label" id="pattern-photo-label">
        Photo in the pattern
      </p>
      <p className="st-hint !mt-0 mb-3">
        {media.length ? "Shown inside the embroidered panel, fading into the stitches." : "Shown inside the embroidered panel, fading into the stitches. Upload a photo first."}
      </p>
      {media.length ? (
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-5" role="group" aria-labelledby="pattern-photo-label">
          <button
            type="button"
            onClick={() => set(null)}
            aria-pressed={!chosen}
            className="grid aspect-square place-items-center rounded-xl border border-dashed border-[#d9c6ad] bg-(--st-ivory-deep) px-1 text-sm text-(--st-ink-soft) transition-transform duration-150 active:scale-[0.97]"
            style={!chosen ? { boxShadow: "0 0 0 3px var(--st-marigold-ink)" } : undefined}
          >
            No photo
          </button>
          {media.map((m) => (
            <Thumb
              key={m.id}
              media={m}
              selected={m.id === chosen}
              label={m.id === chosen ? "Photo in the pattern" : "Show this photo in the pattern"}
              onClick={() => set(m.id === chosen ? null : m.id)}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

function UploadButton({ onFiles, uploading, multiple, children }: { onFiles: (files: File[]) => void; uploading: boolean; multiple?: boolean; children: ReactNode }) {
  return (
    <label className="st-ghost cursor-pointer self-start">
      <PlusIcon /> {uploading ? "Uploading…" : children}
      <input
        type="file"
        className="sr-only"
        accept="image/jpeg,image/png,image/webp"
        multiple={multiple}
        disabled={uploading}
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          if (files.length) onFiles(files);
          e.target.value = "";
        }}
      />
    </label>
  );
}

export function PhotosSection({ content, edit, media, upload, removeMedia, uploading, templateKey }: SectionProps & PhotoProps & { templateKey: string }) {
  const cover = content.hero.coverMediaId;
  const patternPhoto = Boolean(catalogEntry(templateKey)?.meta.features?.patternPhoto);
  const inGallery = new Set(content.gallery);
  const setCover = (id: string | null) => edit({ ...content, hero: { ...content.hero, coverMediaId: id } });
  const toggleGallery = (id: string) =>
    edit({ ...content, gallery: inGallery.has(id) ? content.gallery.filter((g) => g !== id) : [...content.gallery, id] });

  return (
    <Section title="Photos" summary={`${media.length} uploaded, ${content.gallery.length} in the gallery`}>
      <div>
        <p className="st-label">Main photo</p>
        <p className="st-hint !mt-0 mb-3">Tap a photo to make it the main one.</p>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
          {media.map((m) => (
            <Thumb key={m.id} media={m} selected={m.id === cover} label={m.id === cover ? "Main photo" : "Make this the main photo"} onClick={() => setCover(m.id === cover ? null : m.id)} />
          ))}
        </div>
        <div className="mt-3">
          <UploadButton uploading={uploading} onFiles={async (files) => {
            const [added] = await upload(files.slice(0, 1));
            if (added) setCover(added.id);
          }}>
            Upload a main photo
          </UploadButton>
        </div>
      </div>

      {patternPhoto ? <PatternPhotoChoice content={content} edit={edit} media={media} /> : null}

      <div className="border-t border-[#e6d7c4] pt-5">
        <p className="st-label">Gallery</p>
        <p className="st-hint !mt-0 mb-3">Tap photos to add them to the gallery, in the order you tap.</p>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
          {media.map((m) => (
            <div key={m.id} className="relative">
              <Thumb media={m} selected={inGallery.has(m.id)} label={inGallery.has(m.id) ? "Remove from gallery" : "Add to gallery"} onClick={() => toggleGallery(m.id)} />
              {inGallery.has(m.id) ? (
                <span className="pointer-events-none absolute top-1 left-1 grid h-6 min-w-6 place-items-center rounded-full bg-(--st-marigold-ink) px-1 text-xs font-bold text-white">
                  {content.gallery.indexOf(m.id) + 1}
                </span>
              ) : null}
            </div>
          ))}
        </div>
        <div className="mt-3">
          <UploadButton uploading={uploading} multiple onFiles={async (files) => {
            const added = await upload(files);
            if (added.length) edit({ ...content, gallery: [...content.gallery, ...added.map((m) => m.id)].slice(0, 100) });
          }}>
            Upload gallery photos
          </UploadButton>
        </div>
      </div>

      {media.length ? (
        <details className="border-t border-[#e6d7c4] pt-4">
          <summary className="st-quiet cursor-pointer">Delete photos</summary>
          <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5">
            {media.map((m) => (
              <Thumb key={m.id} media={m} label="Delete this photo" onClick={() => confirm("Delete this photo from your invitation?") && removeMedia(m.id)} />
            ))}
          </div>
        </details>
      ) : null}
    </Section>
  );
}

/* ---------- words ---------- */

export function MessageSection({ content, edit }: SectionProps) {
  return (
    <Section title="Your message" summary={content.message ? `${content.message.slice(0, 60)}${content.message.length > 60 ? "…" : ""}` : "No message"}>
      <TextArea label="Message" value={content.message ?? ""} maxLength={3000} rows={6} onChange={(v) => edit({ ...content, message: v })} />
    </Section>
  );
}

/* ---------- people ---------- */

export function HostsSection({ content, edit }: SectionProps) {
  const write = (hosts: InvitationContent["hosts"]) => edit({ ...content, hosts });
  return (
    <Section title="Family and hosts" summary={content.hosts.length ? content.hosts.map((h) => h.name).join(", ") : "Nobody added"}>
      <p className="st-hint !mt-0">The people at the centre (with roles like Bride, Groom-to-be) and the families who invite.</p>
      {content.hosts.map((host, index) => (
        <div key={index} className="grid gap-3 rounded-2xl bg-[#fffaf2] p-4 sm:grid-cols-2">
          <TextInput label="Name" value={host.name} maxLength={80} onChange={(v) => write(content.hosts.map((h, i) => (i === index ? { ...h, name: v } : h)))} />
          <TextInput label="Role" value={host.role ?? ""} maxLength={80} placeholder="Parents of the bride" onChange={(v) => write(content.hosts.map((h, i) => (i === index ? { ...h, role: v || undefined } : h)))} />
          <button type="button" className="st-quiet self-start !text-(--st-danger)" onClick={() => write(content.hosts.filter((_, i) => i !== index))}>
            Remove
          </button>
        </div>
      ))}
      {content.hosts.length < 10 ? (
        <button type="button" className="st-ghost self-start" onClick={() => write([...content.hosts, { name: "", role: "" }])}>
          <PlusIcon /> Add a person
        </button>
      ) : null}
    </Section>
  );
}

export function StorySection({ content, edit, media }: SectionProps & { media: MediaView[] }) {
  const write = (story: InvitationContent["story"]) => edit({ ...content, story });
  return (
    <Section title="Your story" summary={content.story.length ? `${content.story.length} moments` : "Not added"}>
      {content.story.map((item, index) => {
        const set = (patch: Partial<(typeof content.story)[number]>) => write(content.story.map((s, i) => (i === index ? { ...s, ...patch } : s)));
        return (
          <div key={index} className="flex flex-col gap-3 rounded-2xl bg-[#fffaf2] p-4">
            <div className="st-field-row">
              <TextInput label="Moment" value={item.title} maxLength={120} placeholder="The first hello" onChange={(v) => set({ title: v })} />
              <TextInput label="When" value={item.date ?? ""} maxLength={60} placeholder="Diwali, 2019" onChange={(v) => set({ date: v || undefined })} />
            </div>
            <TextArea label="What happened" value={item.text ?? ""} maxLength={1500} rows={3} onChange={(v) => set({ text: v || undefined })} />
            {media.length ? (
              <div>
                <p className="st-label">Photo</p>
                <div className="grid grid-cols-5 gap-2">
                  {media.map((m) => (
                    <Thumb key={m.id} media={m} selected={item.mediaId === m.id} label="Use this photo" onClick={() => set({ mediaId: item.mediaId === m.id ? null : m.id })} />
                  ))}
                </div>
              </div>
            ) : null}
            <button type="button" className="st-quiet self-start !text-(--st-danger)" onClick={() => write(content.story.filter((_, i) => i !== index))}>
              Remove this moment
            </button>
          </div>
        );
      })}
      {content.story.length < 20 ? (
        <button type="button" className="st-ghost self-start" onClick={() => write([...content.story, { title: "" }])}>
          <PlusIcon /> Add a moment
        </button>
      ) : null}
    </Section>
  );
}

/* ---------- replies & contacts ---------- */

export function RsvpSection({ content, edit }: SectionProps) {
  const rsvp = content.rsvp;
  const set = (patch: Partial<InvitationContent["rsvp"]>) => edit({ ...content, rsvp: { ...rsvp, ...patch } });
  return (
    <Section title="Replies" summary={rsvp.enabled ? (rsvp.deadline ? `Open until ${rsvp.deadline}` : "Guests can reply") : "Replies are off"}>
      <Toggle label="Let guests reply" checked={rsvp.enabled} onChange={(v) => set({ enabled: v })} hint="Guests say whether they’re coming and how many." />
      {rsvp.enabled ? (
        <>
          <TextInput label="Reply by (optional)" type="date" value={rsvp.deadline ?? ""} min={todayIst()} onChange={(v) => set({ deadline: v || undefined })} />
          <TextInput label="A note above the form (optional)" value={rsvp.note ?? ""} maxLength={500} onChange={(v) => set({ note: v || undefined })} />
        </>
      ) : null}
    </Section>
  );
}

export function ContactsSection({ content, edit }: SectionProps) {
  const write = (contacts: InvitationContent["contacts"]) => edit({ ...content, contacts });
  return (
    <Section title="Contacts" summary={content.contacts.length ? content.contacts.map((c) => c.name).join(", ") : "None"}>
      <p className="st-hint !mt-0">Guests can call or WhatsApp them for directions or questions.</p>
      {content.contacts.map((contact, index) => {
        const set = (patch: Partial<(typeof content.contacts)[number]>) => write(content.contacts.map((c, i) => (i === index ? { ...c, ...patch } : c)));
        return (
          <div key={index} className="grid gap-3 rounded-2xl bg-[#fffaf2] p-4 sm:grid-cols-2">
            <TextInput label="Name" value={contact.name} maxLength={80} onChange={(v) => set({ name: v })} />
            <TextInput label="Phone" type="tel" value={contact.phone} maxLength={32} placeholder="+91 98290 00000" onChange={(v) => set({ phone: v })} />
            <TextInput label="Who they are (optional)" value={contact.label ?? ""} maxLength={80} placeholder="Brother of the groom" onChange={(v) => set({ label: v || undefined })} />
            <button type="button" className="st-quiet self-end !text-(--st-danger)" onClick={() => write(content.contacts.filter((_, i) => i !== index))}>
              Remove
            </button>
          </div>
        );
      })}
      {content.contacts.length < 5 ? (
        <button type="button" className="st-ghost self-start" onClick={() => write([...content.contacts, { name: "", phone: "" }])}>
          <PlusIcon /> Add a contact
        </button>
      ) : null}
    </Section>
  );
}

/* ---------- with best compliments from ---------- */

const COMPLIMENT_TITLES = ["With best compliments from", "Swagatotsuk", "Darshanabhilashi", "Awaiting your presence"];

export function ComplimentsSection({ content, edit }: SectionProps) {
  const compliments = content.compliments ?? { names: [] };
  const write = (patch: Partial<NonNullable<InvitationContent["compliments"]>>) => edit({ ...content, compliments: { ...compliments, ...patch } });
  const names = compliments.names;
  const filled = names.filter((n) => n.trim());
  return (
    <Section title="With best compliments from" summary={filled.length ? filled.join(", ") : "Not added"}>
      <p className="st-hint !mt-0">The families and relatives sending their good wishes, listed near the end of the invitation. Leave it empty to leave it out.</p>
      <div>
        <p className="st-label">Heading</p>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Heading">
          {COMPLIMENT_TITLES.map((title, i) => (
            <button
              key={title}
              type="button"
              role="radio"
              aria-checked={(compliments.title || COMPLIMENT_TITLES[0]) === title}
              className="st-chip"
              onClick={() => write({ title: i === 0 ? undefined : title })}
            >
              {title}
            </button>
          ))}
        </div>
        <TextInput
          label="Or write your own"
          value={compliments.title && !COMPLIMENT_TITLES.includes(compliments.title) ? compliments.title : ""}
          maxLength={80}
          placeholder="With love and blessings from"
          onChange={(v) => write({ title: v || undefined })}
        />
      </div>
      {names.map((name, index) => (
        <div key={index} className="flex items-end gap-3">
          <div className="min-w-0 flex-1">
            <TextInput
              label={`Name ${index + 1}`}
              value={name}
              maxLength={120}
              placeholder={index === 0 ? "Sharma family, Jaipur" : "Nana–Nani: Ramesh & Sunita Gupta"}
              onChange={(v) => write({ names: names.map((n, i) => (i === index ? v : n)) })}
            />
          </div>
          <button type="button" className="st-quiet mb-2 !text-(--st-danger)" onClick={() => write({ names: names.filter((_, i) => i !== index) })}>
            Remove
          </button>
        </div>
      ))}
      {names.length < 40 ? (
        <button type="button" className="st-ghost self-start" onClick={() => write({ names: [...names, ""] })}>
          <PlusIcon /> Add a name
        </button>
      ) : null}
    </Section>
  );
}

/* ---------- design ---------- */

const SECTION_LABELS: Record<SectionKey, string> = {
  hero: "Headline and photo",
  hosts: "Family",
  message: "Message",
  countdown: "Countdown",
  events: "Events",
  story: "Story",
  gallery: "Gallery",
  rsvp: "Reply form",
  contacts: "Contacts",
  compliments: "With best compliments from",
};

export function DesignSection({
  content,
  edit,
  templateKey,
  occasion,
  onTemplate,
}: SectionProps & { templateKey: string; occasion: Occasion; onTemplate: (key: string) => void }) {
  const entry = catalogEntry(templateKey);
  const options = templatesFor(occasion);
  const hidden = new Set(content.hiddenSections);
  const optional = (entry?.meta.sections ?? []).filter((s) => s !== "hero");
  return (
    <Section title="Design" summary={`${entry?.meta.name ?? templateKey}${entry ? `, ${entry.meta.palettes.find((p) => p.key === content.theme.palette)?.label ?? entry.meta.palettes[0]?.label}` : ""}`}>
      {options.length > 1 ? (
        <div>
          <p className="st-label">Template</p>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Template">
            {options.map(({ meta }) => (
              <button key={meta.key} type="button" role="radio" aria-checked={meta.key === templateKey} className="st-chip" onClick={() => onTemplate(meta.key)}>
                {meta.name}
              </button>
            ))}
          </div>
          <p className="st-hint">Everything you’ve written carries over.</p>
        </div>
      ) : null}
      {entry ? (
        <div>
          <p className="st-label">Colours</p>
          <PaletteChoice palettes={entry.meta.palettes} value={content.theme.palette} onChange={(palette) => edit({ ...content, theme: { ...content.theme, palette } })} />
        </div>
      ) : null}
      <div>
        <p className="st-label">Sections to show</p>
        <div className="flex flex-col gap-3">
          {optional.map((section) => (
            <Toggle
              key={section}
              label={SECTION_LABELS[section]}
              checked={!hidden.has(section)}
              onChange={(on) =>
                edit({
                  ...content,
                  hiddenSections: on ? content.hiddenSections.filter((s) => s !== section) : [...content.hiddenSections, section],
                })
              }
            />
          ))}
        </div>
      </div>
    </Section>
  );
}
