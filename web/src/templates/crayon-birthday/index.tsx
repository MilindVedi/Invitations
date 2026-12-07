import type { CSSProperties, ReactNode } from "react";
import type { TemplateProps } from "../kit/types";
import { DrawingBook } from "./book";
import { COPY, paletteVars } from "./config";
import { Countdown } from "./countdown";
import { composeDrawing, type Drawing } from "./drawing";
import { CrayonPicture, WaxFilter } from "./drawing-svg";
import { handFont, textFont } from "./fonts";
import { CoverCrayon, Ring, SmallSun, SmileySticker, StarSticker, Underline } from "./marks";
import { forHand, toCrayonModel, type CrayonModel } from "./model";
import { MotionRoot } from "./motion-root";
import { CrayonRsvp } from "./rsvp";
import "./crayon.css";

/**
 * Crayon — a child's birthday invitation in a school drawing book. Lift the
 * cover and the picture draws itself in wax crayon. See DESIGN.md. All
 * content comes from the site (model.ts); crayon boxes, copy and pacing from
 * config.ts.
 */
export function CrayonBirthday({ site, preview = false, skipIntro = false }: TemplateProps) {
  const model = toCrayonModel(site);
  const wax = `cr-wax-${model.seed.toString(36)}`;
  const showHero = model.show("hero");
  const drawing = showHero ? composeDrawing({ names: model.names, age: model.age, verb: model.verb, box: model.box, seed: model.seed }) : null;
  let n = 0;
  const next = () => n++;

  return (
    <div className={`cr-root ${handFont.variable} ${textFont.variable}`} style={paletteVars(model.box) as CSSProperties}>
      <WaxFilter id={wax} />
      <MotionRoot>
        <main className="cr-page">
          {showHero && model.invocation ? <p className="cr-invocation">{model.invocation}</p> : null}
          {drawing ? <Hero model={model} drawing={drawing} wax={wax} skipIntro={skipIntro} /> : <div className="h-12" />}
          {model.show("hosts") || model.show("message") ? <Welcome model={model} wax={wax} i={next()} /> : null}
          {model.show("countdown") && model.countdown ? <CountdownPart model={model} wax={wax} i={next()} /> : null}
          {model.show("events") && model.events.length > 0 ? <Events model={model} wax={wax} i={next()} /> : null}
          {model.show("story") && model.story.length > 0 ? <Story model={model} wax={wax} i={next()} /> : null}
          {model.show("gallery") && model.gallery.length > 0 ? <Gallery model={model} wax={wax} i={next()} /> : null}
          {model.show("rsvp") && model.rsvp.enabled ? <Rsvp model={model} wax={wax} preview={preview} i={next()} /> : null}
          {model.show("compliments") && model.compliments.names.length > 0 ? <Compliments model={model} wax={wax} i={next()} /> : null}
          {model.show("contacts") && model.contacts.length > 0 ? <Contacts model={model} wax={wax} i={next()} /> : null}
          <Closing model={model} wax={wax} />
          <footer className="cr-footer">
            {/* The platform's own site — on a guest's subdomain, "/" would be this invitation. */}
            <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.in"} className="cr-made">
              {COPY.madeWith}
            </a>
          </footer>
        </main>
      </MotionRoot>
    </div>
  );
}

/* ------------------------------------------------------------------ pieces */

type Part = { model: CrayonModel; wax: string; i: number };

const mark = (model: CrayonModel, i: number) => model.box.marks[i % model.box.marks.length];

function Heading({ children, model, wax, i }: { children: ReactNode } & Part) {
  return (
    <div className="cr-heading">
      <h2 className="cr-hand cr-h2">{children}</h2>
      <Underline color={mark(model, i)} seed={model.seed + i * 7} wax={wax} />
    </div>
  );
}

function Hero({ model, drawing, wax, skipIntro }: { model: CrayonModel; drawing: Drawing; wax: string; skipIntro: boolean }) {
  const label = model.age ? `${model.displayName} ${model.verb.toLowerCase()} ${model.age}! A crayon drawing.` : `${model.displayName}. A crayon drawing.`;
  return (
    <header className="cr-hero">
      <h1 className="sr-only">{model.title}</h1>
      <DrawingBook skipIntro={skipIntro} settle={drawing.end} openLabel={COPY.open} cover={<Cover model={model} />}>
        <CrayonPicture drawing={drawing} filterId={wax} label={label} />
      </DrawingBook>

      <div className="cr-caption">
        {model.subtitle ? <p className="cr-hand cr-subtitle">{forHand(model.subtitle)}</p> : null}
        {model.when ? (
          <p className="cr-when">
            {model.when}
            {model.time ? <span className="cr-time">{model.time}</span> : null}
          </p>
        ) : null}
        {model.where ? <p className="cr-where">{model.where}</p> : null}
      </div>

      {model.cover ? (
        <figure className="cr-photo cr-photo-cover">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={model.cover} alt={model.displayName} decoding="async" />
          <span className="cr-tape cr-tape-tl" aria-hidden="true" />
          <span className="cr-tape cr-tape-br" aria-hidden="true" />
        </figure>
      ) : null}
    </header>
  );
}

/** The card cover of a school drawing book, with its name label filled in by a parent. */
function Cover({ model }: { model: CrayonModel }) {
  return (
    <div className="cr-cover-face">
      <svg viewBox="0 0 152 70" className="cr-cover-crayons" aria-hidden="true" focusable="false">
        {model.box.letters.slice(0, 5).map((c, i) => (
          <CoverCrayon key={i} color={c} x={4 + i * 25} />
        ))}
        <CoverCrayon color={model.box.sun} x={4 + 5 * 25} />
      </svg>
      <p className="cr-hand cr-cover-title">{COPY.coverTitle}</p>
      <div className="cr-label-card">
        <p className="cr-label-row">
          <span className="cr-label-key">{COPY.coverName}</span>
          <span className="cr-hand cr-label-value">{forHand(model.displayName)}</span>
        </p>
        {model.age ? (
          <p className="cr-label-row">
            <span className="cr-label-key">{COPY.coverAge}</span>
            <span className="cr-hand cr-label-value">{model.age}</span>
          </p>
        ) : null}
        <p className="cr-label-invite">{COPY.coverInvite}</p>
      </div>
    </div>
  );
}

function Welcome({ model, i }: Part) {
  const hosts = model.show("hosts") ? model.hosts : [];
  const message = model.show("message") ? model.message : undefined;
  if (hosts.length === 0 && !message) return null;
  return (
    <section className="cr-section">
      <div className="cr-lined cr-letter">
        {message ? <p className="cr-letter-text">{message}</p> : null}
        {hosts.length > 0 ? (
          <div className={message ? "cr-signed" : ""}>
            <p className="cr-hand cr-love">{COPY.hostsHeading}</p>
            <ul className="cr-hosts">
              {hosts.map((h, k) => (
                <li key={`${h.name}-${k}`}>
                  <span className="cr-host-name">{h.name}</span>
                  {h.role ? <span className="cr-soft"> ({h.role})</span> : null}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <StarSticker color={mark(model, i + 2)} rotate={12} className="cr-letter-sticker" />
      </div>
    </section>
  );
}

function CountdownPart({ model, wax, i }: Part) {
  const countdown = model.countdown!;
  const event = model.events.find((e) => e.startsAt === countdown.target);
  return (
    <section className="cr-section">
      <Heading model={model} wax={wax} i={i}>
        {COPY.countdownHeading}
      </Heading>
      <Countdown
        target={countdown.target}
        label={forHand(countdown.label)}
        dateText={event ? `${event.dayLabel}, ${event.timeLabel.split(" – ")[0]}` : undefined}
        colours={model.box.marks}
        seed={model.seed}
        wax={wax}
      />
    </section>
  );
}

function Events({ model, wax, i }: Part) {
  return (
    <section className="cr-section">
      <Heading model={model} wax={wax} i={i}>
        {COPY.eventsHeading}
      </Heading>
      <div className={`cr-events ${model.events.length > 1 ? "cr-events-many" : ""}`}>
        {model.events.map((event, k) => (
          <article key={event.id} className="cr-card cr-lined" style={{ rotate: `${k % 2 ? 0.8 : -0.7}deg` } as CSSProperties}>
            <span className="cr-tape cr-tape-top" aria-hidden="true" />
            <div className="cr-card-head">
              <p className="cr-date" aria-label={event.dayLabel}>
                <Ring color={mark(model, i + k + 1)} seed={model.seed + k * 13} wax={wax} className="cr-date-ring" />
                <span className="cr-date-wd">{event.date.weekdayShort}</span>
                <span className="cr-hand cr-date-day">{event.date.day}</span>
                <span className="cr-date-mo">{event.date.monthShort}</span>
              </p>
              <div className="min-w-0">
                <h3 className="cr-hand cr-h3">{forHand(event.name)}</h3>
                <p className="cr-time-line">{event.timeLabel}</p>
              </div>
            </div>
            {event.venueName || event.address ? (
              <div className="cr-venue">
                {event.venueName ? <p className="cr-venue-name">{event.venueName}</p> : null}
                {event.address ? <p className="cr-soft">{event.address}</p> : null}
              </div>
            ) : null}
            {event.dressCode ? (
              <p className="cr-dress">
                <span className="cr-dress-key">{COPY.dressCode}:</span> {event.dressCode}
              </p>
            ) : null}
            {event.notes ? <p className="cr-soft cr-notes">{event.notes}</p> : null}
            <div className="cr-actions">
              {event.directionsUrl ? (
                <a className="cr-btn" href={event.directionsUrl} target="_blank" rel="noopener noreferrer">
                  {COPY.directions}
                </a>
              ) : null}
              <a className="cr-btn" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">
                {COPY.calendar}
              </a>
            </div>
            {k === 0 ? <StarSticker color={mark(model, 2)} rotate={-14} className="cr-card-sticker" /> : null}
          </article>
        ))}
      </div>
    </section>
  );
}

function Story({ model, wax, i }: Part) {
  return (
    <section className="cr-section">
      <Heading model={model} wax={wax} i={i}>
        {COPY.storyHeading}
      </Heading>
      <ol className="cr-story">
        {model.story.map((moment, k) => (
          <li key={`${moment.title}-${k}`} className="cr-moment">
            {moment.photo ? (
              <figure className="cr-photo cr-photo-small" style={{ rotate: `${k % 2 ? 2 : -2}deg` } as CSSProperties}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={moment.photo} alt={moment.title} loading="lazy" decoding="async" />
                <span className="cr-tape cr-tape-top" aria-hidden="true" />
              </figure>
            ) : null}
            <div className="min-w-0">
              {moment.date ? <p className="cr-soft cr-moment-date">{moment.date}</p> : null}
              <h3 className="cr-hand cr-h3">{forHand(moment.title)}</h3>
              {moment.text ? <p className="cr-body">{moment.text}</p> : null}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Gallery({ model, wax, i }: Part) {
  const count = model.gallery.length;
  return (
    <section className="cr-section">
      <Heading model={model} wax={wax} i={i}>
        {COPY.galleryHeading}
      </Heading>
      <ul className="cr-gallery">
        {model.gallery.map((src, k) => (
          <li key={`${src}-${k}`} className={`cr-photo ${count % 2 === 1 && k === count - 1 ? "cr-photo-wide" : ""}`} style={{ rotate: `${[-1.6, 1.2, 0.6, -1][k % 4]}deg` } as CSSProperties}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`Photo ${k + 1} of ${count}, ${model.displayName}`} loading="lazy" decoding="async" />
            <span className={`cr-tape ${k % 2 ? "cr-tape-tl" : "cr-tape-top"}`} aria-hidden="true" />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Rsvp({ model, wax, preview, i }: Part & { preview: boolean }) {
  const open = model.rsvp.open || preview;
  return (
    <section className="cr-section" id="rsvp">
      <Heading model={model} wax={wax} i={i}>
        {COPY.rsvpHeading}
      </Heading>
      <div className="cr-lined cr-rsvp">
        {model.rsvp.note ? <p className="cr-body">{model.rsvp.note}</p> : null}
        {model.rsvp.deadlineLabel && open ? (
          <p className="cr-deadline">
            {COPY.rsvpDeadlinePrefix} {model.rsvp.deadlineLabel}
          </p>
        ) : null}
        {open ? (
          <CrayonRsvp slug={model.slug} preview={preview} tick={model.box.age} sticker={mark(model, 2)} wax={wax} />
        ) : (
          <p className="cr-body">{COPY.rsvpClosed}</p>
        )}
      </div>
    </section>
  );
}

function Compliments({ model, wax, i }: Part) {
  const { title, names } = model.compliments;
  return (
    <section className="cr-section">
      <Heading model={model} wax={wax} i={i}>
        {forHand(title)}
      </Heading>
      <ul className={`cr-compliments ${names.length > 3 ? "cr-two-col" : ""}`}>
        {names.map((name, k) => (
          <li key={`${name}-${k}`}>{name}</li>
        ))}
      </ul>
    </section>
  );
}

function Contacts({ model, wax, i }: Part) {
  return (
    <section className="cr-section">
      <Heading model={model} wax={wax} i={i}>
        {COPY.contactsHeading}
      </Heading>
      <ul className="cr-contacts">
        {model.contacts.map((contact) => (
          <li key={`${contact.name}-${contact.phone}`} className="cr-contact">
            <div>
              <p className="cr-hand cr-contact-name">{forHand(contact.name)}</p>
              {contact.label ? <p className="cr-soft">{contact.label}</p> : null}
            </div>
            <div className="cr-actions">
              <a className="cr-btn" href={contact.tel}>
                {COPY.call}
              </a>
              {contact.whatsapp ? (
                <a className="cr-btn" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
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

function Closing({ model, wax }: { model: CrayonModel; wax: string }) {
  return (
    <section className="cr-section cr-closing">
      <SmallSun seed={model.seed + 99} wax={wax} sun={model.box.sun} rays={model.box.rays} />
      <p className="cr-hand cr-closing-line">{COPY.closing}</p>
      <p className="cr-soft">{model.displayName}</p>
      <SmileySticker color={mark(model, 2)} className="cr-closing-sticker" />
    </section>
  );
}
