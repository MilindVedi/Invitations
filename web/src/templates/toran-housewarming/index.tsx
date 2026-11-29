import type { CSSProperties, ReactNode } from "react";
import type { KitEvent } from "../kit/model";
import { hashString, seeded } from "../kit/random";
import type { TemplateProps } from "../kit/types";
import { COPY, paletteFor, paletteVars } from "./config";
import { Countdown } from "./countdown";
import { displayFont, textFont } from "./fonts";
import { DoorGate } from "./gate";
import { toToranModel, type ToranModel } from "./model";
import { Garland, GRAIN, Kalash, Rangoli, Sprig, Tulsi } from "./ornaments";
import { ToranRsvp } from "./rsvp";
import "./toran.css";

/**
 * Toran — a griha pravesh invitation. The guest arrives at the carved front
 * door, opens it, and walks through the new home section by section. See
 * DESIGN.md. Content comes from the site (model.ts); template choices from config.ts.
 */
export function ToranHousewarming({ site, preview = false, skipIntro = false }: TemplateProps) {
  const model = toToranModel(site);
  const palette = paletteFor(model.palette);
  const rootStyle = { ...paletteVars(palette), "--tr-grain": GRAIN } as CSSProperties;
  const showMessage = model.show("message") && Boolean(model.message);
  const showPlate = model.show("hosts") && model.plate.length > 0;

  return (
    <div className={`tr-root ${displayFont.variable} ${textFont.variable}`} style={rootStyle}>
      <DoorGate
        title={model.title}
        titleSize={model.titleSize}
        invocation={model.invocation}
        subtitle={model.subtitle}
        rememberKey={preview ? null : `welcomeme.opened.${model.slug}`}
        skipIntro={skipIntro}
      >
        <main className="tr-home tr-wall">
          {model.show("hero") ? <Hero model={model} /> : null}
          {showMessage || showPlate ? <Angan model={model} showMessage={showMessage} showPlate={showPlate} /> : null}
          {model.show("countdown") && model.countdown ? <Calendar model={model} /> : null}
          {model.show("events") && model.events.length > 0 ? <Events events={model.events} /> : null}
          {model.show("story") && model.story.length > 0 ? <Story model={model} /> : null}
          {model.show("gallery") && model.gallery.length > 0 ? <Gallery model={model} /> : null}
          {model.show("rsvp") && model.rsvp.enabled ? <Rsvp model={model} preview={preview} /> : null}
          {model.show("compliments") && model.compliments.names.length > 0 ? <Compliments model={model} /> : null}
          {model.show("contacts") && model.contacts.length > 0 ? <Contacts model={model} /> : null}
          <Closing model={model} />
        </main>
      </DoorGate>
    </div>
  );
}

/* ------------------------------------------------------------------ pieces */

function Heading({ children, onWood = false }: { children: ReactNode; onWood?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-3">
      <h2 className={`tr-display text-[clamp(2rem,8.6vw,2.6rem)] ${onWood ? "text-(--tr-paper)" : "text-(--tr-ink)"}`}>{children}</h2>
      <Sprig className="w-16" />
    </div>
  );
}

const heroTitle = {
  l: "text-[clamp(2.5rem,11vw,4.25rem)]",
  m: "text-[clamp(2.1rem,8.8vw,3.4rem)]",
  s: "text-[clamp(1.7rem,6.8vw,2.7rem)]",
} as const;

function Hero({ model }: { model: ToranModel }) {
  return (
    <section className="tr-hero flex flex-col items-center px-6 pb-14 pt-14 text-center">
      {model.invocation ? (
        <p lang="hi" className="text-[1.06rem] text-(--tr-ink-soft)">
          {model.invocation}
        </p>
      ) : null}
      <div className="tr-hero-frame mt-14">
        <Garland className="tr-garland" />
        <div className="tr-frame">
          {model.cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={model.cover} alt={model.title} decoding="async" className="h-full w-full object-cover" />
          ) : (
            <div className="tr-nophoto">
              <Rangoli flat className="tr-nophoto-rangoli" />
              <Kalash className="relative w-[44%]" />
            </div>
          )}
        </div>
      </div>
      <h1 className={`tr-display tr-balance mt-12 max-w-[14ch] text-(--tr-ink) ${heroTitle[model.titleSize]}`}>{model.title}</h1>
      {model.subtitle ? <p className="tr-balance mt-4 max-w-[26ch] text-[1.25rem] leading-snug text-(--tr-ink-soft)">{model.subtitle}</p> : null}
      {model.dateLine ? (
        <div className="mt-8 flex flex-col items-center gap-1">
          <p className="tr-display text-[1.6rem] text-(--tr-kumkum)">{model.dateLine}</p>
          {model.placeLine ? <p className="text-[1.06rem] text-(--tr-ink-soft)">{model.placeLine}</p> : null}
        </div>
      ) : null}
    </section>
  );
}

function Nameplate({ model }: { model: ToranModel }) {
  return (
    <div className="tr-plate" aria-label={COPY.plateLabel} role="group">
      {model.plate.map((person, i) => (
        <div key={`${person.name}-${i}`} className="flex flex-col items-center">
          <p className={`tr-display tr-engraved leading-tight ${i === 0 ? "text-[1.45rem]" : "text-[1.25rem]"}`}>{person.name}</p>
          {person.role ? <p className="text-[0.95rem] font-medium text-(--tr-wood-deep)">{person.role}</p> : null}
        </div>
      ))}
    </div>
  );
}

function Angan({ model, showMessage, showPlate }: { model: ToranModel; showMessage: boolean; showPlate: boolean }) {
  return (
    <section className="flex flex-col items-center px-6 pb-16 pt-6 text-center">
      {showMessage ? (
        <>
          <Tulsi className="w-[5.5rem]" />
          <p className="mt-8 max-w-[31ch] text-[1.2rem] leading-[1.75] text-(--tr-ink)">{model.message}</p>
        </>
      ) : null}
      {showPlate ? (
        <div className={showMessage ? "mt-10" : ""}>
          <Nameplate model={model} />
        </div>
      ) : null}
    </section>
  );
}

function Calendar({ model }: { model: ToranModel }) {
  const countdown = model.countdown!;
  const event = model.events.find((e) => e.startsAt === countdown.target) ?? model.events[0];
  return (
    <section className="flex flex-col items-center px-6 pb-16 pt-4 text-center">
      {event ? (
        <div className="tr-calendar-hang">
          <svg viewBox="0 0 100 24" className="w-28" aria-hidden="true">
            <path d="M14 24 L50 4 L86 24" fill="none" stroke="var(--tr-ink-soft)" strokeWidth="1" />
            <circle cx="50" cy="4" r="3" fill="var(--tr-brass-deep)" />
          </svg>
          <div className="tr-calendar">
            <p className="tr-calendar-head">
              {event.date.month} {event.date.year}
            </p>
            <p className="tr-display text-[5.2rem] leading-[1] text-(--tr-ink)">{event.date.day}</p>
            <p className="pb-4 text-[1.05rem] font-medium text-(--tr-ink-soft)">{event.date.weekday}</p>
          </div>
        </div>
      ) : null}
      <div className="mt-9">
        <Countdown target={countdown.target} label={countdown.label} />
      </div>
    </section>
  );
}

function Events({ events }: { events: KitEvent[] }) {
  return (
    <section className="tr-table px-4 py-20">
      <Heading onWood>{COPY.eventsHeading}</Heading>
      <div className="tr-runner mx-auto mt-12">
        {events.map((event, i) => (
          <article key={event.id} className="tr-chit" style={{ "--tilt": `${i % 2 ? 0.5 : -0.6}deg` } as CSSProperties}>
            <p className="tr-display text-[1.75rem] leading-tight text-(--tr-kumkum)">{event.timeLabel}</p>
            <h3 className="tr-display mt-1 text-[1.5rem] leading-tight text-(--tr-ink)">{event.name}</h3>
            <p className="mt-3 text-[1.06rem] font-medium text-(--tr-ink)">{event.dayLabel}</p>
            {event.venueName || event.address ? (
              <div className="mt-3 text-[1.04rem] leading-snug">
                {event.venueName ? <p className="text-(--tr-ink)">{event.venueName}</p> : null}
                {event.address ? <p className="text-(--tr-ink-soft)">{event.address}</p> : null}
              </div>
            ) : null}
            {event.dressCode ? (
              <p className="mt-3 text-[1.02rem] text-(--tr-ink)">
                <span className="text-(--tr-ink-soft)">{COPY.dressCodeLabel}: </span>
                {event.dressCode}
              </p>
            ) : null}
            {event.notes ? <p className="tr-note mt-4 text-[1.02rem] leading-relaxed text-(--tr-ink-soft)">{event.notes}</p> : null}
            <div className="mt-5 flex flex-wrap gap-2.5">
              {event.directionsUrl ? (
                <a className="tr-btn tr-btn-primary" href={event.directionsUrl} target="_blank" rel="noopener noreferrer">
                  {COPY.directionsLabel}
                </a>
              ) : null}
              <a className="tr-btn tr-btn-quiet" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">
                {COPY.calendarLabel}
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Story({ model }: { model: ToranModel }) {
  return (
    <section className="px-6 py-20">
      <Heading>{COPY.storyHeading}</Heading>
      <ol className="tr-story mx-auto mt-12 max-w-[30rem]">
        {model.story.map((moment, i) => (
          <li key={`${moment.title}-${i}`} className="tr-moment">
            <span className="tr-moment-mark" aria-hidden="true" />
            {moment.date ? <p className="tr-display text-[1.2rem] text-(--tr-kumkum)">{moment.date}</p> : null}
            <h3 className="tr-display text-[1.6rem] leading-tight text-(--tr-ink)">{moment.title}</h3>
            {moment.text ? <p className="mt-2 max-w-[34ch] text-[1.08rem] leading-[1.7] text-(--tr-ink-soft)">{moment.text}</p> : null}
            {moment.photo ? (
              <div className="tr-frame tr-frame-small mt-5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={moment.photo} alt={moment.title} loading="lazy" decoding="async" className="h-full w-full object-cover" />
              </div>
            ) : null}
          </li>
        ))}
      </ol>
    </section>
  );
}

function Gallery({ model }: { model: ToranModel }) {
  const random = seeded(hashString(model.slug + model.title));
  const count = model.gallery.length;
  return (
    <section className="px-5 py-20">
      <Heading>{COPY.galleryHeading}</Heading>
      <ul className="tr-photowall mx-auto mt-14">
        {model.gallery.map((src, i) => {
          // Rhythm: one wide, two tall; a lone last photo goes wide.
          const wide = i % 3 === 0 || (i === count - 1 && i % 3 === 1);
          const tilt = ((random() - 0.5) * 1.8).toFixed(2);
          return (
            <li key={`${src}-${i}`} className={wide ? "tr-hung col-span-2" : "tr-hung"} style={{ "--tilt": `${tilt}deg` } as CSSProperties}>
              <div className={`tr-frame ${wide ? "aspect-[3/2]" : "aspect-[3/4]"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={`${model.title}, photo ${i + 1}`} loading="lazy" decoding="async" className="h-full w-full object-cover" />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Rsvp({ model, preview }: { model: ToranModel; preview: boolean }) {
  return (
    <section className="px-5 py-20 text-center">
      <Heading>{COPY.rsvpHeading}</Heading>
      {model.rsvp.note ? <p className="mx-auto mt-6 max-w-[30ch] text-[1.1rem] leading-relaxed text-(--tr-ink-soft)">{model.rsvp.note}</p> : null}
      {model.rsvp.deadlineLabel ? (
        <p className="mt-2 text-[1.06rem] font-medium text-(--tr-ink)">
          {COPY.rsvpDeadlinePrefix} {model.rsvp.deadlineLabel}
        </p>
      ) : null}
      <div className="mx-auto mt-10 max-w-[26rem]">
        {model.rsvp.open || preview ? (
          <ToranRsvp slug={model.slug} preview={preview} />
        ) : (
          <p className="tr-register py-8 text-[1.1rem] text-(--tr-ink-soft)">{COPY.rsvpClosed}</p>
        )}
      </div>
    </section>
  );
}

/* The families sending their wishes, each on a small brass plate — the name board in a building's lobby. */
function Compliments({ model }: { model: ToranModel }) {
  return (
    <section className="px-6 pb-16 pt-4 text-center">
      <h2 className="tr-display text-[1.6rem] text-balance text-(--tr-ink)">{model.compliments.title}</h2>
      <ul className="mx-auto mt-7 flex max-w-[40rem] flex-wrap justify-center gap-3.5">
        {model.compliments.names.map((name, i) => (
          <li key={`${name}-${i}`} className="tr-plate tr-plate-small w-full sm:w-auto">
            <span className="tr-display tr-engraved text-[1.1rem] leading-snug text-balance">{name}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Contacts({ model }: { model: ToranModel }) {
  return (
    <section className="px-6 pb-20 pt-4 text-center">
      <h2 className="tr-display text-[1.6rem] text-(--tr-ink)">{COPY.contactsHeading}</h2>
      <ul className="mt-7 flex flex-col items-center gap-7">
        {model.contacts.map((contact, i) => (
          <li key={`${contact.phone}-${i}`} className="flex flex-col items-center gap-2.5">
            <p className="text-[1.15rem] font-semibold text-(--tr-ink)">{contact.name}</p>
            {contact.label ? <p className="-mt-2 text-[1rem] text-(--tr-ink-soft)">{contact.label}</p> : null}
            <div className="flex gap-2.5">
              <a className="tr-btn tr-btn-primary" href={contact.tel}>
                {COPY.callLabel}
              </a>
              {contact.whatsapp ? (
                <a className="tr-btn tr-btn-quiet" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
                  {COPY.whatsappLabel}
                </a>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Closing({ model }: { model: ToranModel }) {
  return (
    <footer className="tr-floorband flex flex-col items-center px-6 pb-10 pt-16 text-center">
      <Rangoli className="w-40" />
      <p lang="hi" className="tr-display mt-8 text-[clamp(2.2rem,10vw,3rem)] leading-tight text-(--tr-marigold)">
        {COPY.closingHindi}
      </p>
      <p className="mt-3 text-[1.2rem] text-(--tr-on-floor)">{COPY.closing}</p>
      <p className="tr-display mt-2 text-[1.3rem] text-(--tr-on-floor)">{model.signoff}</p>
      {/* The platform's own site — on a guest's subdomain, "/" would be this invitation. */}
      <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.com"} className="tr-madewith mt-16 text-[0.9rem]">
        {COPY.madeWith}
      </a>
    </footer>
  );
}
