import type { CSSProperties, ReactNode } from "react";
import { COPY } from "./config";
import { Countdown } from "./countdown";
import type { ChitthiEvent, ChitthiModel } from "./model";
import { Postmark } from "./ornaments";
import { ChitthiRsvp } from "./rsvp";

/**
 * Everything below the letter. Quiet on purpose: the desk ground, printed
 * headings, prints for photographs, and two paper objects — the event forms
 * (each franked with its own postmark) and the reply card.
 */
export function Page({ model, preview }: { model: ChitthiModel; preview: boolean }) {
  let tilt = 0;
  const nextTilt = () => model.tilts[tilt++ % model.tilts.length];

  return (
    <main className="ch-main">
      {model.show("hero") && model.cover ? (
        <div className="ch-col ch-cover-wrap">
          <Print src={model.cover} alt={model.title} tilt={nextTilt()} className="ch-cover" eager />
        </div>
      ) : null}
      {model.show("countdown") && model.countdown ? <CountdownBlock model={model} /> : null}
      {model.show("events") && model.events.length > 0 ? <Events events={model.events} /> : null}
      {model.show("story") && model.story.length > 0 ? <Story model={model} nextTilt={nextTilt} /> : null}
      {model.show("gallery") && model.gallery.length > 0 ? <Gallery model={model} nextTilt={nextTilt} /> : null}
      {model.show("rsvp") && model.rsvp.enabled ? <Rsvp model={model} preview={preview} /> : null}
      {model.show("compliments") && model.compliments.names.length > 0 ? <Compliments model={model} /> : null}
      {model.show("contacts") && model.contacts.length > 0 ? <Contacts model={model} /> : null}
      <Closing model={model} />
    </main>
  );
}

function Section({ id, heading, children, className = "" }: { id: string; heading: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`ch-section ${className}`} aria-labelledby={id}>
      <div className="ch-col">
        <h2 id={id} className="ch-print ch-h2">
          {heading}
        </h2>
        {children}
      </div>
    </section>
  );
}

function Print({ src, alt, tilt, className = "", eager = false }: { src: string; alt: string; tilt: number; className?: string; eager?: boolean }) {
  return (
    <figure className={`ch-print-photo ${className}`} style={{ "--tilt": `${tilt}deg` } as CSSProperties}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} loading={eager ? undefined : "lazy"} decoding="async" />
    </figure>
  );
}

function CountdownBlock({ model }: { model: ChitthiModel }) {
  const countdown = model.countdown!;
  const event = model.events.find((e) => e.startsAt === countdown.target);
  return (
    <section className="ch-section ch-countdown">
      <div className="ch-col">
        <Countdown target={countdown.target} label={countdown.label} dateText={event ? `${event.dayLabel}, ${event.timeLabel.split(" – ")[0]}` : undefined} />
      </div>
    </section>
  );
}

function Events({ events }: { events: ChitthiEvent[] }) {
  return (
    <Section id="ch-events" heading={COPY.eventsHeading}>
      <div className="mt-8 flex flex-col gap-7">
        {events.map((event) => (
          <article key={event.id} className="ch-form ch-paper">
            <Postmark
              data={event.postmark}
              uid={`ch-pm-${event.id.replace(/[^a-zA-Z0-9_-]/g, "")}`}
              className="ch-form-mark"
              style={{ "--tilt": `${event.tilt}deg` } as CSSProperties}
            />
            <h3 className="ch-hand ch-form-title">{event.name}</h3>
            <dl className="ch-fields">
              <div className="ch-field">
                <dt>{COPY.labelDate}</dt>
                <dd>{event.dayLabel}</dd>
              </div>
              <div className="ch-field">
                <dt>{COPY.labelTime}</dt>
                <dd>{event.timeLabel}</dd>
              </div>
              {event.venueName || event.address ? (
                <div className="ch-field">
                  <dt>{COPY.labelPlace}</dt>
                  <dd>
                    {event.venueName ? <span className="block font-medium">{event.venueName}</span> : null}
                    {event.address ? <span className="block">{event.address}</span> : null}
                  </dd>
                </div>
              ) : null}
              {event.dressCode ? (
                <div className="ch-field">
                  <dt>{COPY.labelDress}</dt>
                  <dd>{event.dressCode}</dd>
                </div>
              ) : null}
              {event.notes ? (
                <div className="ch-field">
                  <dt>{COPY.labelNote}</dt>
                  <dd>{event.notes}</dd>
                </div>
              ) : null}
            </dl>
            <div className="mt-5 flex flex-wrap gap-3">
              {event.directionsUrl ? (
                <a className="ch-btn" href={event.directionsUrl} target="_blank" rel="noopener noreferrer">
                  {COPY.directions}
                </a>
              ) : null}
              <a className="ch-btn" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">
                {COPY.calendar}
              </a>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}

function Story({ model, nextTilt }: { model: ChitthiModel; nextTilt: () => number }) {
  return (
    <Section id="ch-story" heading={COPY.storyHeading}>
      <ol className="ch-story mt-8">
        {model.story.map((moment, i) => (
          <li key={`${moment.title}-${i}`} className="ch-moment">
            {moment.date ? <p className="text-[1.02rem] text-(--ch-on-accent)">{moment.date}</p> : null}
            <h3 className="ch-hand mt-0.5 text-[1.55rem] leading-[1.2] text-(--ch-on)">{moment.title}</h3>
            {moment.text ? <p className="mt-1.5 max-w-[36ch] text-[1.1rem] leading-[1.6] text-(--ch-on-soft)">{moment.text}</p> : null}
            {moment.photo ? <Print src={moment.photo} alt={moment.title} tilt={nextTilt()} className="ch-story-photo mt-5" /> : null}
          </li>
        ))}
      </ol>
    </Section>
  );
}

function Gallery({ model, nextTilt }: { model: ChitthiModel; nextTilt: () => number }) {
  const count = model.gallery.length;
  return (
    <Section id="ch-gallery" heading={COPY.galleryHeading}>
      <ul className={`ch-gallery mt-8 ${count === 1 ? "ch-gallery-one" : ""}`}>
        {model.gallery.map((src, i) => (
          <li key={`${src}-${i}`}>
            <Print src={src} alt={`Photograph ${i + 1} of ${count}, ${model.title}`} tilt={nextTilt()} />
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Rsvp({ model, preview }: { model: ChitthiModel; preview: boolean }) {
  const open = model.rsvp.open || preview;
  return (
    <Section id="ch-rsvp" heading={COPY.rsvpHeading}>
      {model.rsvp.note ? <p className="mt-4 max-w-[36ch] text-[1.12rem] leading-relaxed text-(--ch-on-soft)">{model.rsvp.note}</p> : null}
      <div className="ch-reply ch-paper mt-8">
        <div className="ch-reply-head">
          <p className="ch-print ch-reply-name">{COPY.rsvpCard}</p>
          <p className="ch-print ch-reply-stamp">{COPY.rsvpNoStamp}</p>
        </div>
        {open && model.rsvp.deadlineLabel ? (
          <p className="mt-1 text-[1.05rem] text-(--ch-print)">
            {COPY.rsvpDeadline} {model.rsvp.deadlineLabel}
          </p>
        ) : null}
        <div className="mt-6">
          {open ? <ChitthiRsvp slug={model.slug} preview={preview} /> : <p className="text-[1.12rem] leading-relaxed text-(--ch-text)">{COPY.rsvpClosed}</p>}
        </div>
      </div>
    </Section>
  );
}

function Compliments({ model }: { model: ChitthiModel }) {
  const { title, names } = model.compliments;
  return (
    <Section id="ch-compliments" heading={title}>
      <ul className={`mt-7 ${names.length > 3 ? "sm:columns-2 sm:gap-x-10" : ""}`}>
        {names.map((name, i) => (
          <li key={`${name}-${i}`} className="break-inside-avoid pb-3.5 text-[1.18rem] leading-snug text-(--ch-on)">
            {name}
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Contacts({ model }: { model: ChitthiModel }) {
  return (
    <Section id="ch-contacts" heading={COPY.contactsHeading}>
      <ul className="mt-7 flex flex-col gap-6">
        {model.contacts.map((contact) => (
          <li key={`${contact.name}-${contact.phone}`} className="flex flex-col gap-2.5">
            <div>
              <p className="ch-hand text-[1.4rem] leading-tight text-(--ch-on)">{contact.name}</p>
              {contact.label ? <p className="text-[1.05rem] text-(--ch-on-soft)">{contact.label}</p> : null}
            </div>
            <div className="flex flex-wrap gap-3">
              <a className="ch-btn" href={contact.tel}>
                {COPY.call}
              </a>
              {contact.whatsapp ? (
                <a className="ch-btn" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
                  {COPY.whatsapp}
                </a>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Closing({ model }: { model: ChitthiModel }) {
  return (
    <section className="ch-section ch-closing">
      <div className="ch-col text-center">
        <p className="ch-hand text-[clamp(2.2rem,10vw,2.9rem)] leading-[1.15] text-(--ch-on)">{COPY.closing}</p>
        {model.sender ? (
          <p className="mt-3 text-[1.12rem] text-(--ch-on-soft)">
            {COPY.signoff} {model.sender}
          </p>
        ) : null}
      </div>
    </section>
  );
}
