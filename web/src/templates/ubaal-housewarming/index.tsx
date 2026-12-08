import type { CSSProperties, ReactNode } from "react";
import type { TemplateProps } from "../kit/types";
import { COPY, paletteVars } from "./config";
import { Countdown } from "./countdown";
import { displayFont, textFont } from "./fonts";
import { langOf, toUbaalModel, type UbaalModel } from "./model";
import { MotionRoot } from "./motion-root";
import { Patila } from "./patila";
import { UbaalRsvp } from "./rsvp";
import { LightButton, Stove } from "./stove";
import "./ubaal.css";

/**
 * Ubaal — a housewarming invitation built around the first milk boiled in the
 * new kitchen. See DESIGN.md. All content comes from the site (model.ts);
 * palettes and copy from config.ts; the pot from patila.tsx; the stage from
 * stove.tsx.
 */
export function UbaalHousewarming({ site, preview = false, skipIntro = false }: TemplateProps) {
  const model = toUbaalModel(site);
  const showHero = model.show("hero");

  return (
    <Stove
      gate={showHero && !skipIntro}
      className={`ub-root ${displayFont.variable} ${textFont.variable}`}
      style={paletteVars(model.colours) as CSSProperties}
    >
      <MotionRoot>
        {showHero ? <Hero model={model} /> : null}

        <div className="ub-col">
          {showHero && model.cover ? (
            <figure className="ub-cover">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={model.cover} alt={model.displayNames} decoding="async" fetchPriority="high" />
            </figure>
          ) : null}
          {model.show("hosts") || model.show("message") ? <Families model={model} /> : null}
          {model.show("countdown") && model.countdown ? <CountdownSection model={model} /> : null}
          {model.show("events") && model.events.length > 0 ? <Events model={model} /> : null}
          {model.show("story") && model.story.length > 0 ? <Story model={model} /> : null}
          {model.show("gallery") && model.tiles.length > 0 ? <Gallery model={model} /> : null}
          {model.show("rsvp") && model.rsvp.enabled ? <Rsvp model={model} preview={preview} /> : null}
          {model.show("compliments") && model.compliments.names.length > 0 ? <Compliments model={model} /> : null}
          {model.show("contacts") && model.contacts.length > 0 ? <Contacts model={model} /> : null}

          <Closing model={model} />
          <footer className="pb-10 pt-2 text-center">
            {/* The platform's own site — on a guest's subdomain, "/" would be this invitation. */}
            <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.in"} className="ub-made">
              {COPY.madeWith}
            </a>
          </footer>
        </div>
      </MotionRoot>
    </Stove>
  );
}

/* ------------------------------------------------------------------ pieces */

function Heading({ children, lang }: { children: ReactNode; lang?: string }) {
  return (
    <h2 className="ub-display ub-h2" lang={lang}>
      {children}
    </h2>
  );
}

function Hero({ model }: { model: UbaalModel }) {
  const [first, second] = model.names;
  // Long family titles ("The Venkataraghavan family of Mylapore") step down so they settle in two or three lines.
  const size = model.totalLength > 34 ? "ub-names-long" : "";
  return (
    <header className="ub-hero">
      <div className="ub-scene">
        {model.invocation ? (
          <p className="ub-invocation" lang={langOf(model.invocation)}>
            {model.invocation}
          </p>
        ) : null}
        <span className="ub-tiles" aria-hidden="true" />
        <span className="ub-glow ub-anim" aria-hidden="true" />
        <Patila id="ubh" steam className="ub-hero-pot" />
        <span className="ub-counter" aria-hidden="true" />
      </div>

      <div className="ub-hero-text">
        <h1
          className={`ub-display ub-names ub-after ${second ? "ub-names-pair" : ""} ${size}`}
          data-ub-names
          tabIndex={-1}
          lang={langOf(model.names.join(" "))}
          style={{ "--len": model.longestWord, "--k": 0 } as CSSProperties}
        >
          {second ? (
            <>
              <span className="ub-name">{first}</span>
              <span className="ub-amp" aria-hidden="true">
                &amp;
              </span>
              <span className="sr-only"> {COPY.and} </span>
              <span className="ub-name">{second}</span>
            </>
          ) : (
            <span className="ub-name">{first}</span>
          )}
        </h1>
        {model.subtitle ? (
          <p className="ub-after ub-subtitle" style={{ "--k": 1 } as CSSProperties} lang={langOf(model.subtitle)}>
            {model.subtitle}
          </p>
        ) : null}
        {model.dateRange || model.placeLine ? (
          <div className="ub-after ub-hero-meta" style={{ "--k": 2 } as CSSProperties}>
            {model.dateRange ? <p className="ub-hero-date">{model.dateRange}</p> : null}
            {model.placeLine ? <p className="text-(--ub-ink-soft)">{model.placeLine}</p> : null}
          </div>
        ) : null}

        <LightButton label={COPY.open} hint={COPY.openHint} />
      </div>
    </header>
  );
}

function Families({ model }: { model: UbaalModel }) {
  const families = model.show("hosts") ? model.hosts : [];
  const message = model.show("message") ? model.message : undefined;
  if (families.length === 0 && !message) return null;

  return (
    <section className="ub-section">
      {message ? (
        <p className="ub-message" lang={langOf(message)}>
          {message}
        </p>
      ) : null}
      {families.length > 0 ? (
        <div className={message ? "mt-12" : ""}>
          <Heading>{COPY.familiesHeading}</Heading>
          <ul className="mt-6 flex flex-col gap-4">
            {families.map((family, i) => (
              <li key={`${family.name}-${i}`}>
                <p className="ub-display text-[1.4rem] leading-snug" lang={langOf(family.name)}>
                  {family.name}
                </p>
                {family.role ? <p className="text-(--ub-ink-soft)">{family.role}</p> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

function CountdownSection({ model }: { model: UbaalModel }) {
  const countdown = model.countdown!;
  const event = model.events.find((e) => e.startsAt === countdown.target);
  return (
    <section className="ub-section">
      <Countdown
        target={countdown.target}
        label={countdown.label}
        dateText={event ? `${event.dayLabel}, ${event.timeLabel.split(" – ")[0]}` : undefined}
      />
    </section>
  );
}

function Events({ model }: { model: UbaalModel }) {
  return (
    <section className="ub-section">
      <Heading>{COPY.eventsHeading}</Heading>
      <ol className="ub-events mt-8">
        {model.events.map((event) => (
          <li key={event.id} className="ub-event">
            <p className="ub-event-time">{event.timeLabel}</p>
            <div>
              <h3 className="ub-display ub-event-name" lang={langOf(event.name)}>
                {event.name}
              </h3>
              <p className="mt-0.5 text-(--ub-ink-soft)">{event.dayLabel}</p>
              {event.venueName || event.address ? (
                <div className="mt-3">
                  {event.venueName ? <p className="text-[1.06rem] leading-snug">{event.venueName}</p> : null}
                  {event.address ? <p className="mt-0.5 leading-snug text-(--ub-ink-soft)">{event.address}</p> : null}
                </div>
              ) : null}
              {event.dressCode ? (
                <p className="mt-3 leading-snug text-(--ub-ink-soft)">
                  <span className="text-(--ub-ink)">{COPY.dressCode}:</span> {event.dressCode}
                </p>
              ) : null}
              {event.notes ? <p className="mt-2 leading-snug text-(--ub-ink-soft)">{event.notes}</p> : null}
              <div className="mt-3 flex flex-wrap gap-x-7">
                {event.directionsUrl ? (
                  <a className="ub-link" href={event.directionsUrl} target="_blank" rel="noopener noreferrer">
                    {COPY.directions}
                  </a>
                ) : null}
                <a className="ub-link" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">
                  {COPY.calendar}
                </a>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Story({ model }: { model: UbaalModel }) {
  return (
    <section className="ub-section">
      <Heading>{COPY.storyHeading}</Heading>
      <ol className="mt-8 flex flex-col gap-10">
        {model.story.map((moment, i) => (
          <li key={`${moment.title}-${i}`}>
            {moment.date ? <p className="text-(--ub-accent)">{moment.date}</p> : null}
            <h3 className="ub-display ub-story-title">{moment.title}</h3>
            {moment.text ? <p className="mt-1.5 max-w-[38ch] leading-relaxed text-(--ub-ink-soft)">{moment.text}</p> : null}
            {moment.photo ? (
              <figure className="ub-story-photo mt-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={moment.photo} alt={moment.title} loading="lazy" decoding="async" />
              </figure>
            ) : null}
          </li>
        ))}
      </ol>
    </section>
  );
}

function Gallery({ model }: { model: UbaalModel }) {
  const count = model.tiles.length;
  return (
    <section className="ub-section">
      <Heading>{COPY.galleryHeading}</Heading>
      <ul className="ub-tiles-grid mt-8">
        {model.tiles.map((tile, i) => (
          <li key={`${tile.src}-${i}`} className={tile.span === "full" ? "ub-tile-full" : "ub-tile-half"}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={tile.src} alt={`Photo ${i + 1} of ${count}, ${model.displayNames}`} loading="lazy" decoding="async" />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Rsvp({ model, preview }: { model: UbaalModel; preview: boolean }) {
  const open = model.rsvp.open || preview;
  return (
    <section className="ub-section" id="rsvp">
      <Heading>{COPY.rsvpHeading}</Heading>
      {model.rsvp.note ? <p className="mt-4 max-w-[34ch] text-[1.06rem] leading-relaxed text-(--ub-ink-soft)">{model.rsvp.note}</p> : null}
      {model.rsvp.deadlineLabel && open ? (
        <p className="mt-1 text-(--ub-accent)">
          {COPY.rsvpDeadlinePrefix} {model.rsvp.deadlineLabel}
        </p>
      ) : null}
      <div className="mt-8 max-w-[26rem]">
        {open ? <UbaalRsvp slug={model.slug} preview={preview} /> : <p className="text-[1.06rem] text-(--ub-ink-soft)">{COPY.rsvpClosed}</p>}
      </div>
    </section>
  );
}

function Compliments({ model }: { model: UbaalModel }) {
  const { title, names } = model.compliments;
  return (
    <section className="ub-section">
      <Heading lang={langOf(title)}>{title}</Heading>
      <ul className={`mt-6 ${names.length > 4 ? "sm:columns-2 sm:gap-x-10" : ""}`}>
        {names.map((name, i) => (
          <li key={`${name}-${i}`} className="ub-display ub-italic break-inside-avoid pb-3 text-[1.25rem] leading-snug" lang={langOf(name)}>
            {name}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Contacts({ model }: { model: UbaalModel }) {
  return (
    <section className="ub-section">
      <Heading>{COPY.contactsHeading}</Heading>
      <ul className="mt-6 flex flex-col gap-6">
        {model.contacts.map((contact, i) => (
          <li key={`${contact.phone}-${i}`}>
            <p className="ub-display text-[1.3rem] leading-tight" lang={langOf(contact.name)}>
              {contact.name}
            </p>
            {contact.label ? <p className="text-(--ub-ink-soft)">{contact.label}</p> : null}
            <div className="mt-0.5 flex flex-wrap gap-x-7">
              <a className="ub-link" href={contact.tel}>
                {COPY.call}
              </a>
              {contact.whatsapp ? (
                <a className="ub-link" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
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

/** The pot again, small and settled: the wish the ritual makes. */
function Closing({ model }: { model: UbaalModel }) {
  return (
    <section className="ub-closing">
      <Patila id="ubc" className="ub-mini-pot" />
      <p className="ub-display ub-closing-line">{COPY.closing}</p>
      <p className="mt-3 text-(--ub-ink-soft)" lang={langOf(model.displayNames)}>
        {COPY.closingSignoff}, {model.displayNames}
      </p>
    </section>
  );
}
