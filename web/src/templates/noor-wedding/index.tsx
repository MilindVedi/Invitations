import type { CSSProperties, ReactNode } from "react";
import type { TemplateProps } from "../kit/types";
import { COPY, paletteVars } from "./config";
import { Countdown } from "./countdown";
import { displayFont, textFont } from "./fonts";
import { NoorGate } from "./gate";
import { toNoorModel, type NoorModel } from "./model";
import { MotionRoot } from "./motion-root";
import { Crescent, GirihStrip, Star8, StarRule } from "./ornaments";
import { NoorRsvp } from "./rsvp";
import "./noor.css";

/**
 * Noor — a nikah / walima invitation under a crescent moon, with gold girih
 * tilework that assembles itself from a single star. See DESIGN.md. All
 * content comes from the site (model.ts); palettes, copy and timing from
 * config.ts.
 */
export function NoorWedding({ site, preview = false, skipIntro = false }: TemplateProps) {
  const model = toNoorModel(site);
  const page = <Page model={model} preview={preview} />;

  return (
    <div className={`nr-root ${displayFont.variable} ${textFont.variable}`} style={paletteVars(model.colours) as CSSProperties}>
      <MotionRoot>
        {model.show("hero") ? (
          <NoorGate words={<HeroWords model={model} />} seed={model.slug + model.title} skipIntro={skipIntro} rememberKey={preview ? null : `welcomeme.opened.${model.slug}`}>
            {page}
          </NoorGate>
        ) : (
          <div className="nr-court" data-nr-stage="open">
            <div className="nr-page">{page}</div>
          </div>
        )}
      </MotionRoot>
    </div>
  );
}

/* ------------------------------------------------------------------ hero */

/** Each line comes out of the light at its own moment (ms after the tap). */
const at = (ms: number) => ({ "--w": `${ms}ms` }) as CSSProperties;

function HeroWords({ model }: { model: NoorModel }) {
  const [first, second] = model.names;
  const nameStyle = { "--len": model.longestWord } as CSSProperties;

  return (
    <div className="flex flex-col items-center text-center">
      <Crescent size={72} className="nr-w nr-crescent nr-hero-moon" style={at(900)} />
      {model.invocation ? (
        <p className="nr-w nr-invocation" style={at(1150)} dir={model.invocationRtl ? "rtl" : undefined} lang={model.invocationRtl ? "ar" : undefined}>
          {model.invocation}
        </p>
      ) : null}
      <h1 className="nr-names" style={nameStyle}>
        <span className="nr-w nr-name" style={at(1350)}>
          {first}
        </span>
        {second ? (
          <>
            <span className="nr-w nr-amp" style={at(1550)} aria-hidden="true">
              &amp;
            </span>
            <span className="sr-only"> {COPY.and} </span>
            <span className="nr-w nr-name" style={at(1700)}>
              {second}
            </span>
          </>
        ) : null}
      </h1>
      {model.subtitle ? (
        <p className="nr-w nr-subtitle" style={at(2000)}>
          {model.subtitle}
        </p>
      ) : null}
      {model.dateRange ? (
        <p className="nr-w nr-display nr-dateline" style={at(2200)}>
          {model.dateRange}
        </p>
      ) : null}
      {model.placeLine ? (
        <p className="nr-w nr-placeline" style={at(2350)}>
          {model.placeLine}
        </p>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ page */

function Page({ model, preview }: { model: NoorModel; preview: boolean }) {
  return (
    <main className="nr-main">
      {model.show("hero") && model.cover ? <Cover src={model.cover} alt={model.displayNames} /> : null}
      {model.show("hosts") || model.show("message") ? <Blessings model={model} /> : null}
      {model.show("countdown") && model.countdown ? <CountdownBand model={model} /> : null}
      {model.show("events") && model.events.length > 0 ? <Events model={model} /> : null}
      {model.show("story") && model.story.length > 0 ? <Story model={model} /> : null}
      {model.show("gallery") && model.gallery.length > 0 ? <Gallery model={model} /> : null}
      {model.show("rsvp") && model.rsvp.enabled ? <Rsvp model={model} preview={preview} /> : null}
      {model.show("compliments") && model.compliments.names.length > 0 ? <Compliments model={model} /> : null}
      {model.show("contacts") && model.contacts.length > 0 ? <Contacts model={model} /> : null}
      <Closing model={model} />
      <footer className="nr-footer">
        {/* The platform's own site — on a guest's subdomain, "/" would be this invitation. */}
        <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.in"} className="nr-made">
          {COPY.madeWith}
        </a>
      </footer>
    </main>
  );
}

function Heading({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <h2 className="nr-display nr-h2">{children}</h2>
      <StarRule />
    </div>
  );
}

function Cover({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="nr-section nr-cover-wrap">
      <figure className="nr-octo nr-cover">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} decoding="async" className="h-full w-full object-cover" />
      </figure>
    </div>
  );
}

function Blessings({ model }: { model: NoorModel }) {
  const families = model.show("hosts") ? model.family : [];
  const message = model.show("message") ? model.message : undefined;
  if (families.length === 0 && !message) return null;

  return (
    <section className="nr-section text-center">
      {families.length > 0 ? (
        <>
          <p className="nr-kicker">{COPY.familiesHeading}</p>
          <ul className={`nr-families ${families.length === 2 ? "nr-families-two" : ""}`}>
            {families.map((family, i) => (
              <li key={`${family.name}-${i}`} className="flex flex-col items-center gap-1">
                <p className="nr-display text-[1.45rem] leading-[1.25] text-(--nr-ink)">{family.name}</p>
                {family.role ? <p className="text-[1.08rem] text-(--nr-ink-soft)">{family.role}</p> : null}
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {message ? <p className={`nr-message ${families.length ? "mt-12" : ""}`}>{message}</p> : null}
    </section>
  );
}

function CountdownBand({ model }: { model: NoorModel }) {
  const countdown = model.countdown!;
  const event = model.events.find((e) => e.startsAt === countdown.target);
  return (
    <section className="nr-band">
      <Countdown
        target={countdown.target}
        label={countdown.label}
        dateText={event ? `${event.dayLabel}, ${event.timeLabel.split(" – ")[0]}` : undefined}
      />
    </section>
  );
}

function Events({ model }: { model: NoorModel }) {
  return (
    <section className="nr-section">
      <Heading>{COPY.eventsHeading}</Heading>
      <div className="mt-11 flex flex-col gap-7">
        {model.events.map((event) => (
          <article key={event.id} className="nr-panel">
            <div className="nr-panel-inner">
              <header className="nr-event-head">
                <p className="nr-date" aria-label={event.dayLabel}>
                  <span className="nr-display nr-date-day">{event.date.day}</span>
                  <span className="nr-date-rest">
                    <span>{event.date.month}</span>
                    <span>{event.date.weekday}</span>
                  </span>
                </p>
                <div className="min-w-0">
                  <h3 className="nr-display text-[1.75rem] leading-[1.1] text-(--nr-ink)">{event.name}</h3>
                  <p className="mt-1 text-[1.12rem] text-(--nr-metal)">{event.timeLabel}</p>
                </div>
              </header>
              {event.venueName || event.address ? (
                <div className="mt-5">
                  {event.venueName ? <p className="text-[1.15rem] font-bold leading-snug text-(--nr-ink)">{event.venueName}</p> : null}
                  {event.address ? <p className="mt-0.5 text-[1.06rem] leading-snug text-(--nr-ink-soft)">{event.address}</p> : null}
                </div>
              ) : null}
              {event.dressCode ? (
                <p className="mt-3 text-[1.06rem] leading-snug text-(--nr-ink-soft)">
                  <span className="text-(--nr-ink)">{COPY.dressCode}:</span> {event.dressCode}
                </p>
              ) : null}
              {event.notes ? <p className="mt-2 text-[1.06rem] leading-snug text-(--nr-ink-soft)">{event.notes}</p> : null}
              <div className="mt-6 flex flex-wrap gap-3">
                {event.directionsUrl ? (
                  <a className="nr-btn" href={event.directionsUrl} target="_blank" rel="noopener noreferrer">
                    {COPY.directions}
                  </a>
                ) : null}
                <a className="nr-btn" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">
                  {COPY.calendar}
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Story({ model }: { model: NoorModel }) {
  return (
    <section className="nr-section">
      <Heading>{COPY.storyHeading}</Heading>
      <ol className="nr-story mt-11">
        {model.story.map((moment, i) => (
          <li key={`${moment.title}-${i}`} className="nr-moment">
            <Star8 size={18} className="nr-moment-star" />
            {moment.date ? <p className="text-[1.05rem] text-(--nr-metal)">{moment.date}</p> : null}
            <h3 className="nr-display mt-1 text-[1.55rem] leading-[1.2] text-(--nr-ink)">{moment.title}</h3>
            {moment.text ? <p className="mt-2 max-w-[36ch] text-[1.12rem] leading-[1.65] text-(--nr-ink-soft)">{moment.text}</p> : null}
            {moment.photo ? (
              <figure className="nr-octo nr-story-photo mt-5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={moment.photo} alt={moment.title} loading="lazy" decoding="async" className="h-full w-full object-cover" />
              </figure>
            ) : null}
          </li>
        ))}
      </ol>
    </section>
  );
}

function Gallery({ model }: { model: NoorModel }) {
  const count = model.gallery.length;
  return (
    <section className="nr-section">
      <Heading>{COPY.galleryHeading}</Heading>
      <ul className={`nr-gallery mt-11 ${count === 1 ? "nr-gallery-one" : ""}`}>
        {model.gallery.map((src, i) => (
          <li key={`${src}-${i}`} className="nr-octo nr-tile-photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`Photo ${i + 1} of ${count}, ${model.displayNames}`} loading="lazy" decoding="async" className="h-full w-full object-cover" />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Rsvp({ model, preview }: { model: NoorModel; preview: boolean }) {
  const open = model.rsvp.open || preview;
  return (
    <section className="nr-section text-center" id="rsvp">
      <Heading>{COPY.rsvpHeading}</Heading>
      {model.rsvp.note ? <p className="mx-auto mt-6 max-w-[34ch] text-[1.15rem] leading-relaxed text-(--nr-ink-soft)">{model.rsvp.note}</p> : null}
      {model.rsvp.deadlineLabel && open ? (
        <p className="mt-3 text-[1.1rem] text-(--nr-metal)">
          {COPY.rsvpDeadlinePrefix} {model.rsvp.deadlineLabel}
        </p>
      ) : null}
      <div className="mx-auto mt-9 max-w-[26rem]">
        {open ? <NoorRsvp slug={model.slug} preview={preview} /> : <p className="text-[1.15rem] text-(--nr-ink-soft)">{COPY.rsvpClosed}</p>}
      </div>
    </section>
  );
}

function Compliments({ model }: { model: NoorModel }) {
  const { title, names } = model.compliments;
  return (
    <section className="nr-section text-center">
      <Heading>{title}</Heading>
      <ul className="mt-9 flex flex-col items-center gap-4">
        {names.map((name, i) => (
          <li key={`${name}-${i}`} className="nr-display text-[1.3rem] leading-snug text-(--nr-ink)">
            {name}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Contacts({ model }: { model: NoorModel }) {
  return (
    <section className="nr-section text-center">
      <Heading>{COPY.contactsHeading}</Heading>
      <ul className="mt-9 flex flex-col items-center gap-8">
        {model.contacts.map((contact) => (
          <li key={`${contact.name}-${contact.phone}`} className="flex flex-col items-center gap-3">
            <div>
              <p className="nr-display text-[1.35rem] leading-tight text-(--nr-ink)">{contact.name}</p>
              {contact.label ? <p className="text-[1.06rem] text-(--nr-ink-soft)">{contact.label}</p> : null}
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <a className="nr-btn" href={contact.tel}>
                {COPY.call}
              </a>
              {contact.whatsapp ? (
                <a className="nr-btn" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
                  {COPY.whatsapp}
                </a>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Closing({ model }: { model: NoorModel }) {
  return (
    <section className="nr-closing text-center">
      <GirihStrip className="nr-strip" />
      <div className="nr-section nr-closing-words">
      <Crescent size={56} className="nr-crescent mx-auto" />
      <p className="nr-display mt-6 text-[clamp(1.8rem,8vw,2.4rem)] leading-[1.2] text-(--nr-metal-lit)">{COPY.closing}</p>
      <p className="mt-4 text-[1.15rem] text-(--nr-ink-soft)">
        {COPY.closingSignoff}, {model.displayNames}
      </p>
      </div>
    </section>
  );
}
