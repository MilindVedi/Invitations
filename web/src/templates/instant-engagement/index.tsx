import type { CSSProperties, ReactNode } from "react";
import type { TemplateProps } from "../kit/types";
import { COPY, paletteVars, timingVars } from "./config";
import { Countdown } from "./countdown";
import { handFont, textFont } from "./fonts";
import { Gallery } from "./gallery";
import { langOf, toInstantModel, type InstantEvent, type InstantModel, type Lay } from "./model";
import { MotionRoot } from "./motion-root";
import { Camera, Doodle, Pin, Squiggle, SvgDefs, Tape } from "./ornaments";
import { InstantRsvp } from "./rsvp";
import { OpenButton, PrintStage } from "./stage";
import "./instant.css";

/**
 * Instant — an engagement scrapbook of instant photos. See DESIGN.md. All
 * content comes from the site (model.ts); palettes, copy and timing from
 * config.ts; the print itself from stage.tsx and instant.css.
 */
export function InstantEngagement({ site, preview = false, skipIntro = false }: TemplateProps) {
  const model = toInstantModel(site);
  const showHero = model.show("hero");

  return (
    <PrintStage
      gate={showHero && !skipIntro}
      className={`in-root ${handFont.variable} ${textFont.variable}`}
      style={{ ...paletteVars(model.colours), ...timingVars() } as CSSProperties}
    >
      <SvgDefs />
      <MotionRoot>
        {showHero ? <Hero model={model} /> : null}

        <div className="in-col">
          {model.show("hosts") || model.show("message") ? <Note model={model} /> : null}
          {model.show("countdown") && model.countdown ? <CountdownSection model={model} /> : null}
          {model.show("story") && model.story.length > 0 ? <Story model={model} /> : null}
          {model.show("events") && model.events.length > 0 ? <Events events={model.events} /> : null}
        </div>
        {model.show("gallery") && model.tiles.length > 0 ? (
          <section className="in-section in-col in-col-wide">
            <Heading>{COPY.galleryHeading}</Heading>
            <Gallery tiles={model.tiles} names={model.displayNames} hint={COPY.galleryHint} />
          </section>
        ) : null}
        <div className="in-col">
          {model.show("rsvp") && model.rsvp.enabled ? <Rsvp model={model} preview={preview} /> : null}
          {model.show("compliments") && model.compliments.names.length > 0 ? <Compliments model={model} /> : null}
          {model.show("contacts") && model.contacts.length > 0 ? <Contacts model={model} /> : null}
          <Closing model={model} />
          <footer className="pb-10 pt-2 text-center">
            {/* The platform's own site — on a guest's subdomain, "/" would be this invitation. */}
            <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.in"} className="in-made">
              {COPY.madeWith}
            </a>
          </footer>
        </div>
      </MotionRoot>
    </PrintStage>
  );
}

/* ------------------------------------------------------------------ pieces */

function Heading({ children, lang }: { children: ReactNode; lang?: string }) {
  return (
    <div className="flex flex-col items-start gap-1.5">
      <h2 className="in-h2" lang={lang}>
        {children}
      </h2>
      <Squiggle className="text-(--in-accent)" />
    </div>
  );
}

/** What fills a frame with no picture: a developed colour field and a doodle. */
function Field({ lay, initials, big = false }: { lay: Lay; initials?: string[]; big?: boolean }) {
  return (
    <span className="in-field" style={{ backgroundImage: lay.field }} aria-hidden="true">
      {initials && initials.length > 0 ? (
        <span className="in-field-initials">
          {initials[0]}
          {initials[1] ? (
            <>
              <Doodle kind="heart" size={big ? 44 : 28} className="in-field-heart" />
              {initials[1]}
            </>
          ) : null}
        </span>
      ) : (
        <Doodle kind={lay.doodle} size={big ? 96 : 64} className="in-field-doodle" />
      )}
    </span>
  );
}

function Hero({ model }: { model: InstantModel }) {
  return (
    <header className="in-hero">
      {model.invocation ? (
        <p className="in-invocation" lang={model.invocationLang}>
          {model.invocation}
        </p>
      ) : null}

      <div className="in-camera-wrap">
        <Camera className="in-camera" />
        <div className="in-print-window">
          <div className="in-eject">
            <div className="in-settle" style={{ "--tilt": `${model.coverLay.tilt}deg` } as CSSProperties}>
              <figure className="in-snap in-snap-hero">
                <span className="in-snap-img">
                  <span className="in-dev-base" aria-hidden="true" />
                  <span className="in-dev-img">
                    {model.cover ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={model.cover} alt={model.displayNames} decoding="async" fetchPriority="high" />
                    ) : (
                      <Field lay={model.coverLay} initials={model.initials} big />
                    )}
                  </span>
                  <span className="in-haze" aria-hidden="true" />
                </span>
                <figcaption className="in-caption">
                  <h1
                    className="in-names"
                    data-in-names
                    tabIndex={-1}
                    lang={langOf(model.caption.join(" "))}
                    style={{ "--len": model.captionLen } as CSSProperties}
                  >
                    {model.caption.map((line, i) => (
                      <span key={i} className="in-line" style={{ "--k": i } as CSSProperties}>
                        {i === 1 ? <span className="sr-only">{COPY.and} </span> : null}
                        <span aria-hidden={i === 1 ? true : undefined}>{line}</span>
                        {i === 1 ? <span className="sr-only">{line.replace(/^&\s*/, "")}</span> : null}
                        <i className="in-wipe" aria-hidden="true" />
                      </span>
                    ))}
                  </h1>
                </figcaption>
              </figure>
            </div>
          </div>
          <OpenButton label={COPY.open} />
        </div>
      </div>

      {model.subtitle || model.dateRange || model.placeLine ? (
        <div className="in-after in-hero-meta">
          {model.subtitle ? <p className="in-hand in-subtitle">{model.subtitle}</p> : null}
          {model.dateRange ? <p className="in-hero-date">{model.dateRange}</p> : null}
          {model.placeLine ? <p className="text-(--in-ink-soft)">{model.placeLine}</p> : null}
        </div>
      ) : null}
    </header>
  );
}

/** Families, and the couple's message written on a taped-in note. */
function Note({ model }: { model: InstantModel }) {
  const families = model.show("hosts") ? model.family : [];
  const message = model.show("message") ? model.message : undefined;
  if (families.length === 0 && !message) return null;

  return (
    <section className="in-section">
      {message ? (
        <div className="in-note">
          <Tape tape={{ colour: model.colours.tapes[1], x: -4, angle: -5 }} />
          <p className="in-hand in-note-text" lang={langOf(message)}>
            {message}
          </p>
        </div>
      ) : null}
      {families.length > 0 ? (
        <div className={message ? "mt-14" : ""}>
          <Heading>{COPY.familiesHeading}</Heading>
          <ul className="mt-7 flex flex-col gap-5">
            {families.map((family, i) => (
              <li key={`${family.name}-${i}`}>
                <p className="text-[1.25rem] font-semibold leading-snug" lang={langOf(family.name)}>
                  {family.name}
                </p>
                {family.role ? <p className="in-hand text-[1.1rem] text-(--in-ink-soft)">{family.role}</p> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

function CountdownSection({ model }: { model: InstantModel }) {
  const countdown = model.countdown!;
  const event = model.events.find((e) => e.startsAt === countdown.target);
  return (
    <section className="in-section">
      <Countdown target={countdown.target} label={countdown.label} dateText={event ? `${event.dayLabel}, ${event.timeLabel.split(" – ")[0]}` : undefined} />
    </section>
  );
}

function Story({ model }: { model: InstantModel }) {
  return (
    <section className="in-section">
      <Heading>{COPY.storyHeading}</Heading>
      <ol className="in-story mt-10">
        {model.story.map((moment, i) => (
          <li key={`${moment.title}-${i}`} className="in-moment" style={{ "--tilt": `${moment.tilt}deg` } as CSSProperties}>
            <figure className="in-snap in-snap-story">
              <Tape tape={moment.tape} />
              <span className="in-snap-img">
                {moment.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={moment.photo} alt="" loading="lazy" decoding="async" />
                ) : (
                  <Field lay={moment} />
                )}
              </span>
              <figcaption className="in-snap-caption">
                <span className="in-hand in-snap-title">{moment.title}</span>
                {moment.date ? <span className="in-hand in-snap-date">{moment.date}</span> : null}
              </figcaption>
            </figure>
            {moment.text ? <p className="in-moment-text">{moment.text}</p> : null}
          </li>
        ))}
      </ol>
    </section>
  );
}

function Events({ events }: { events: InstantEvent[] }) {
  return (
    <section className="in-section">
      <Heading>{COPY.eventsHeading}</Heading>
      <ol className="mt-12 flex flex-col gap-12">
        {events.map((event) => (
          <li key={event.id} className="in-card" style={{ "--tilt": `${event.tilt}deg` } as CSSProperties}>
            <Pin />
            <p className="in-hand text-[1.35rem] font-bold leading-tight text-(--in-accent-text)">{event.dayLabel}</p>
            <h3 className="in-event-name" lang={langOf(event.name)}>
              {event.name}
            </h3>
            <p className="mt-1 font-semibold">{event.timeLabel}</p>
            {event.venueName || event.address ? (
              <div className="mt-4">
                {event.venueName ? <p className="text-[1.08rem] font-medium leading-snug">{event.venueName}</p> : null}
                {event.address ? <p className="mt-0.5 leading-snug text-(--in-ink-soft)">{event.address}</p> : null}
              </div>
            ) : null}
            {event.dressCode ? (
              <p className="mt-3 leading-snug text-(--in-ink-soft)">
                <span className="font-semibold text-(--in-ink)">{COPY.dressCode}:</span> {event.dressCode}
              </p>
            ) : null}
            {event.notes ? <p className="in-hand mt-3 text-[1.15rem] leading-snug text-(--in-ink-soft)">{event.notes}</p> : null}
            <div className="mt-5 flex flex-wrap gap-2.5">
              {event.directionsUrl ? (
                <a className="in-btn" href={event.directionsUrl} target="_blank" rel="noopener noreferrer">
                  {COPY.directions}
                </a>
              ) : null}
              <a className="in-btn" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">
                {COPY.calendar}
              </a>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Rsvp({ model, preview }: { model: InstantModel; preview: boolean }) {
  const open = model.rsvp.open || preview;
  return (
    <section className="in-section" id="rsvp">
      <Heading>{COPY.rsvpHeading}</Heading>
      {model.rsvp.note ? <p className="mt-6 max-w-[34ch] text-[1.08rem] leading-relaxed text-(--in-ink-soft)">{model.rsvp.note}</p> : null}
      {model.rsvp.deadlineLabel && open ? (
        <p className="mt-2 font-medium text-(--in-accent-text)">
          {COPY.rsvpDeadlinePrefix} {model.rsvp.deadlineLabel}
        </p>
      ) : null}
      <div className="in-card in-card-form mt-12" style={{ "--tilt": "0.5deg" } as CSSProperties}>
        <Pin />
        {open ? <InstantRsvp slug={model.slug} preview={preview} /> : <p className="in-hand text-[1.3rem] leading-snug">{COPY.rsvpClosed}</p>}
      </div>
    </section>
  );
}

function Compliments({ model }: { model: InstantModel }) {
  const { title, names } = model.compliments;
  return (
    <section className="in-section">
      <Heading lang={langOf(title)}>{title}</Heading>
      <ul className={`mt-8 ${names.length > 4 ? "sm:columns-2 sm:gap-x-10" : ""}`}>
        {names.map((name, i) => (
          <li key={`${name}-${i}`} className="in-hand break-inside-avoid pb-3 text-[1.3rem] leading-snug" lang={langOf(name)}>
            {name}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Contacts({ model }: { model: InstantModel }) {
  return (
    <section className="in-section">
      <Heading>{COPY.contactsHeading}</Heading>
      <ul className="mt-8 flex flex-col gap-7">
        {model.contacts.map((contact, i) => (
          <li key={`${contact.phone}-${i}`}>
            <p className="text-[1.25rem] font-semibold leading-tight" lang={langOf(contact.name)}>
              {contact.name}
            </p>
            {contact.label ? <p className="in-hand text-[1.1rem] text-(--in-ink-soft)">{contact.label}</p> : null}
            <div className="mt-3 flex flex-wrap gap-2.5">
              <a className="in-btn" href={contact.tel}>
                {COPY.call}
              </a>
              {contact.whatsapp ? (
                <a className="in-btn" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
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

function Closing({ model }: { model: InstantModel }) {
  return (
    <section className="in-section in-closing">
      <div className="in-closing-doodles" aria-hidden="true">
        <Doodle kind="star" size={34} className="text-(--in-accent) -rotate-12" />
        <Doodle kind="heart" size={58} className="text-(--in-accent)" />
        <Doodle kind="sparkle" size={30} className="text-(--in-accent) rotate-12" />
      </div>
      <p className="in-hand mt-4 text-[clamp(2.6rem,12vw,3.6rem)] font-bold leading-[1.05]">{COPY.closing}</p>
      <p className="mt-3 text-[1.1rem]">{COPY.closingLine}</p>
      <p className="in-hand mt-5 text-[1.3rem] text-(--in-ink-soft)" lang={langOf(model.displayNames)}>
        {COPY.closingSignoff}, {model.displayNames}
      </p>
    </section>
  );
}
