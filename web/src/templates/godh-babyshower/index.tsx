import type { CSSProperties, ReactNode } from "react";
import type { TemplateProps } from "../kit/types";
import { Lap } from "./blessings";
import { COPY, paletteVars, timingVars } from "./config";
import { Countdown } from "./countdown";
import { displayFont, textFont } from "./fonts";
import { langOf, toGodhModel, type GodhModel } from "./model";
import { MotionRoot } from "./motion-root";
import { GodhRsvp } from "./rsvp";
import { GodhStage, OpenButton } from "./stage";
import "./godh.css";

/**
 * Godh — a godh bharai invitation on a silk sari seen from above. The pallu is
 * laid out, blessings drop into the lap, and her name is woven into the
 * border. See DESIGN.md. All content comes from the site (model.ts); palettes,
 * copy and timing from config.ts; the still-life from blessings.tsx.
 */
export function GodhBabyShower({ site, preview = false, skipIntro = false }: TemplateProps) {
  const model = toGodhModel(site);
  const showHero = model.show("hero");

  return (
    <GodhStage
      gate={showHero && !skipIntro}
      className={`gd-root ${displayFont.variable} ${textFont.variable}`}
      style={{ ...paletteVars(model.colours), ...timingVars() } as CSSProperties}
    >
      <MotionRoot>
        <div className="gd-sari">
          {showHero ? <Hero model={model} /> : <span className="gd-crossband" aria-hidden="true" />}

          <div className="gd-col">
            {showHero && model.cover ? (
              <figure className="gd-print gd-cover">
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
          </div>

          <span className="gd-crossband" aria-hidden="true" />
          <footer className="gd-col pb-10 pt-6">
            {/* The platform's own site — on a guest's subdomain, "/" would be this invitation. */}
            <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.in"} className="gd-made">
              {COPY.madeWith}
            </a>
          </footer>
        </div>
      </MotionRoot>
    </GodhStage>
  );
}

/* ------------------------------------------------------------------ pieces */

const WEFTS = [0, 1, 2, 3, 4, 5];

function Heading({ children, lang }: { children: ReactNode; lang?: string }) {
  return (
    <div className="mb-9">
      <h2 className="gd-display gd-h2" lang={lang}>
        {children}
      </h2>
      <span className="gd-strip" aria-hidden="true" />
    </div>
  );
}

function Hero({ model }: { model: GodhModel }) {
  return (
    <header className="gd-hero">
      {model.invocation ? (
        <p className="gd-invocation" lang={langOf(model.invocation)}>
          {model.invocation}
        </p>
      ) : null}

      <div className="gd-pallu">
        <Lap />
      </div>

      <div className="gd-band">
        <span className="gd-band-edge" aria-hidden="true" />
        <div className="gd-field">
          <h1
            className="gd-display gd-names"
            data-gd-names
            tabIndex={-1}
            lang={langOf(`${model.woven} ${model.partner ?? ""}`)}
            style={{ "--len": model.fitLength } as CSSProperties}
          >
            <span className="gd-woven">{model.woven}</span>
            {model.partner ? (
              <>
                <span className="sr-only"> {COPY.and} </span>
                <span className="gd-woven gd-partner">
                  <span aria-hidden="true">&amp; </span>
                  {model.partner}
                </span>
              </>
            ) : null}
          </h1>
          <span className="gd-wefts" aria-hidden="true">
            {WEFTS.map((k) => (
              <i key={k} className="gd-weft" style={{ "--k": k } as CSSProperties} />
            ))}
          </span>
        </div>
        <span className="gd-band-edge gd-band-edge-b" aria-hidden="true" />
      </div>

      <div className="gd-hero-foot">
        {model.subtitle || model.dateRange || model.placeLine ? (
          <div className="gd-hero-meta">
            {model.subtitle ? (
              <p className="gd-after gd-display gd-subtitle" style={{ "--k": 0 } as CSSProperties} lang={langOf(model.subtitle)}>
                {model.subtitle}
              </p>
            ) : null}
            {model.dateRange ? (
              <p className="gd-after gd-hero-date" style={{ "--k": 1 } as CSSProperties}>
                {model.dateRange}
              </p>
            ) : null}
            {model.placeLine ? (
              <p className="gd-after mt-0.5 text-(--gd-ink-soft)" style={{ "--k": 2 } as CSSProperties}>
                {model.placeLine}
              </p>
            ) : null}
          </div>
        ) : null}
        <OpenButton label={COPY.open} lead={COPY.invited} />
      </div>
    </header>
  );
}

function Families({ model }: { model: GodhModel }) {
  const families = model.show("hosts") ? model.family : [];
  const message = model.show("message") ? model.message : undefined;
  if (families.length === 0 && !message) return null;

  return (
    <section className="gd-section">
      {message ? (
        <p className="gd-message" lang={langOf(message)}>
          {message}
        </p>
      ) : null}
      {families.length > 0 ? (
        <div className={message ? "mt-14" : ""}>
          <Heading>{COPY.familiesHeading}</Heading>
          <ul className="flex flex-col gap-6">
            {families.map((family, i) => (
              <li key={`${family.name}-${i}`}>
                <p className="gd-display text-[1.4rem] leading-snug" lang={langOf(family.name)}>
                  {family.name}
                </p>
                {family.role ? <p className="text-(--gd-ink-soft)">{family.role}</p> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

function CountdownSection({ model }: { model: GodhModel }) {
  const countdown = model.countdown!;
  const event = model.events.find((e) => e.startsAt === countdown.target);
  return (
    <section className="gd-section">
      <Countdown target={countdown.target} label={countdown.label} dateText={event ? `${event.dayLabel}, ${event.timeLabel.split(" – ")[0]}` : undefined} />
    </section>
  );
}

function Events({ model }: { model: GodhModel }) {
  return (
    <section className="gd-section">
      <Heading>{COPY.eventsHeading}</Heading>
      <ol className="flex flex-col gap-11">
        {model.events.map((event) => (
          <li key={event.id} className="gd-event">
            <p className="gd-date" aria-hidden="true">
              <span className="gd-display gd-date-day">{event.date.day}</span>
              <span className="text-[0.92rem] leading-tight">{event.date.monthShort}</span>
            </p>
            <div className="min-w-0">
              <h3 className="gd-display gd-event-name" lang={langOf(event.name)}>
                {event.name}
              </h3>
              <p className="mt-1 text-(--gd-accent)">
                <span className="sr-only">{event.dayLabel}, </span>
                <span aria-hidden="true">{event.date.weekday}, </span>
                {event.timeLabel}
              </p>
              {event.venueName || event.address ? (
                <div className="mt-4">
                  {event.venueName ? <p className="text-[1.06rem] font-medium leading-snug">{event.venueName}</p> : null}
                  {event.address ? <p className="mt-0.5 leading-snug text-(--gd-ink-soft)">{event.address}</p> : null}
                </div>
              ) : null}
              {event.dressCode ? (
                <p className="mt-3 leading-snug text-(--gd-ink-soft)">
                  <span className="text-(--gd-ink)">{COPY.dressCode}:</span> {event.dressCode}
                </p>
              ) : null}
              {event.notes ? <p className="mt-2 leading-snug text-(--gd-ink-soft)">{event.notes}</p> : null}
              <div className="mt-4 flex flex-wrap gap-2.5">
                {event.directionsUrl ? (
                  <a className="gd-btn" href={event.directionsUrl} target="_blank" rel="noopener noreferrer">
                    {COPY.directions}
                  </a>
                ) : null}
                <a className="gd-btn" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">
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

function Story({ model }: { model: GodhModel }) {
  return (
    <section className="gd-section">
      <Heading>{COPY.storyHeading}</Heading>
      <ol className="flex flex-col gap-11">
        {model.story.map((moment, i) => (
          <li key={`${moment.title}-${i}`}>
            {moment.date ? <p className="text-(--gd-accent)">{moment.date}</p> : null}
            <h3 className="gd-display gd-story-title" lang={langOf(moment.title)}>
              {moment.title}
            </h3>
            {moment.text ? <p className="mt-2 max-w-[36ch] leading-relaxed text-(--gd-ink-soft)">{moment.text}</p> : null}
            {moment.photo ? (
              <figure className="gd-print gd-story-photo mt-5" style={{ "--tilt": i % 2 ? "1deg" : "-1.2deg" } as CSSProperties}>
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

function Gallery({ model }: { model: GodhModel }) {
  const count = model.tiles.length;
  return (
    <section className="gd-section">
      <Heading>{COPY.galleryHeading}</Heading>
      <ul className="gd-tiles">
        {model.tiles.map((tile, i) => (
          <li key={`${tile.src}-${i}`} className={`gd-print ${tile.span === "full" ? "gd-tile-full" : "gd-tile-half"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={tile.src} alt={`Photo ${i + 1} of ${count}, ${model.displayNames}`} loading="lazy" decoding="async" />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Rsvp({ model, preview }: { model: GodhModel; preview: boolean }) {
  const open = model.rsvp.open || preview;
  return (
    <section className="gd-section" id="rsvp">
      <Heading>{COPY.rsvpHeading}</Heading>
      {model.rsvp.note ? <p className="max-w-[34ch] text-[1.08rem] leading-relaxed text-(--gd-ink-soft)">{model.rsvp.note}</p> : null}
      {model.rsvp.deadlineLabel && open ? (
        <p className="mt-2 text-(--gd-accent)">
          {COPY.rsvpDeadlinePrefix} {model.rsvp.deadlineLabel}
        </p>
      ) : null}
      <div className="mt-8 max-w-[26rem]">
        {open ? <GodhRsvp slug={model.slug} preview={preview} /> : <p className="text-[1.08rem] text-(--gd-ink-soft)">{COPY.rsvpClosed}</p>}
      </div>
    </section>
  );
}

function Compliments({ model }: { model: GodhModel }) {
  const { title, names } = model.compliments;
  return (
    <section className="gd-section">
      <Heading lang={langOf(title)}>{title}</Heading>
      <ul className={names.length > 4 ? "sm:columns-2 sm:gap-x-10" : ""}>
        {names.map((name, i) => (
          <li key={`${name}-${i}`} className="gd-display break-inside-avoid pb-4 text-[1.3rem] leading-snug" lang={langOf(name)}>
            {name}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Contacts({ model }: { model: GodhModel }) {
  return (
    <section className="gd-section">
      <Heading>{COPY.contactsHeading}</Heading>
      <ul className="flex flex-col gap-7">
        {model.contacts.map((contact, i) => (
          <li key={`${contact.phone}-${i}`}>
            <p className="gd-display text-[1.35rem] leading-tight" lang={langOf(contact.name)}>
              {contact.name}
            </p>
            {contact.label ? <p className="text-(--gd-ink-soft)">{contact.label}</p> : null}
            <div className="mt-3 flex flex-wrap gap-2.5">
              <a className="gd-btn" href={contact.tel}>
                {COPY.call}
              </a>
              {contact.whatsapp ? (
                <a className="gd-btn" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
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

function Closing({ model }: { model: GodhModel }) {
  return (
    <section className="gd-section gd-closing">
      <p lang="mr" className="gd-display gd-closing-mr">
        {COPY.closingMr}
      </p>
      <p className="gd-display mt-2 text-[clamp(1.3rem,5.6vw,1.6rem)] leading-snug">{COPY.closing}</p>
      <p className="mt-5 text-(--gd-ink-soft)" lang={langOf(model.displayNames)}>
        {COPY.closingSignoff}, {model.displayNames}
      </p>
    </section>
  );
}
