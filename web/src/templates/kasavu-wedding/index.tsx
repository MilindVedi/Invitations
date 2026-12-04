import type { CSSProperties, ReactNode } from "react";
import type { TemplateProps } from "../kit/types";
import { COPY, paletteVars } from "./config";
import { Countdown } from "./countdown";
import { displayFont, textFont } from "./fonts";
import { Loom, OpenButton } from "./loom";
import { langOf, toKasavuModel, type KasavuModel } from "./model";
import { MotionRoot } from "./motion-root";
import { KasavuRsvp } from "./rsvp";
import "./kasavu.css";

/**
 * Kasavu — a quiet wedding invitation on handloom ivory with a single gold
 * zari border. See DESIGN.md. All content comes from the site (model.ts);
 * palettes and copy from config.ts; the weave and the selvedge from loom.tsx.
 */
export function KasavuWedding({ site, preview = false, skipIntro = false }: TemplateProps) {
  const model = toKasavuModel(site);
  const showHero = model.show("hero");

  return (
    <Loom
      gate={showHero && !skipIntro}
      className={`ks-root ${displayFont.variable} ${textFont.variable}`}
      style={paletteVars(model.colours) as CSSProperties}
    >
      <MotionRoot>
        {showHero ? <Hero model={model} /> : null}

        <div className="ks-col ks-run-wrap">
          <span className="ks-run" data-ks-run aria-hidden="true">
            <i className="ks-zari-v" />
          </span>
          {showHero && model.cover ? (
            <figure className="ks-cover">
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
        </div>

        <div className="ks-col">
          <Closing model={model} />
          <footer className="pb-10 pt-4">
            {/* The platform's own site — on a guest's subdomain, "/" would be this invitation. */}
            <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.in"} className="ks-made">
              {COPY.madeWith}
            </a>
          </footer>
        </div>
      </MotionRoot>
    </Loom>
  );
}

/* ------------------------------------------------------------------ pieces */

/** A short run of zari turning off the selvedge into a heading (or any line it introduces). */
function Branch() {
  return (
    <span className="ks-seg ks-right ks-branch" aria-hidden="true">
      <i className="ks-zari-h" />
    </span>
  );
}

function Heading({ children, lang }: { children: ReactNode; lang?: string }) {
  return (
    <h2 className="ks-display ks-h2 ks-branched" data-ks-knot lang={lang}>
      <Branch />
      {children}
    </h2>
  );
}

function Hero({ model }: { model: KasavuModel }) {
  const [first, second] = model.names;
  return (
    <header className="ks-hero" data-ks-hero>
      <span className="ks-seg ks-down ks-hero-sel" aria-hidden="true">
        <i className="ks-zari-v" />
      </span>

      {model.invocation ? (
        <p className="ks-invocation" lang={langOf(model.invocation)}>
          {model.invocation}
        </p>
      ) : null}

      <div className="ks-frame" data-ks-frame>
        <span className="ks-seg ks-right ks-f-top" aria-hidden="true">
          <i className="ks-zari-h" />
        </span>
        <span className="ks-seg ks-down ks-f-right" aria-hidden="true">
          <i className="ks-zari-vr" />
        </span>
        <span className="ks-seg ks-left ks-f-bottom" aria-hidden="true">
          <i className="ks-zari-hb" />
        </span>

        <h1
          className={`ks-display ks-names ${second ? "" : "ks-names-single"}`}
          data-ks-names
          tabIndex={-1}
          lang={langOf(model.names.join(" "))}
          style={{ "--len": model.longestWord } as CSSProperties}
        >
          {second ? (
            <>
              <span className="ks-name ks-name-a">{first}</span>
              <span className="ks-amp" aria-hidden="true">
                &amp;
              </span>
              <span className="sr-only"> {COPY.and} </span>
              <span className="ks-name ks-name-b">{second}</span>
            </>
          ) : (
            <span className="ks-name">{first}</span>
          )}
        </h1>
        {model.subtitle ? (
          <p className="ks-after ks-subtitle" style={{ "--k": 0 } as CSSProperties}>
            {model.subtitle}
          </p>
        ) : null}
      </div>

      {model.dateRange || model.placeLine ? (
        <div className="ks-after ks-hero-meta" style={{ "--k": 1 } as CSSProperties}>
          {model.dateRange ? <p className="ks-display ks-hero-date">{model.dateRange}</p> : null}
          {model.placeLine ? <p className="mt-1.5 text-(--ks-ink-soft)">{model.placeLine}</p> : null}
        </div>
      ) : null}

      <OpenButton label={COPY.open} />
    </header>
  );
}

function Families({ model }: { model: KasavuModel }) {
  const families = model.show("hosts") ? model.family : [];
  const message = model.show("message") ? model.message : undefined;
  if (families.length === 0 && !message) return null;

  return (
    <section className="ks-section">
      {families.length > 0 ? (
        <>
          <Heading>{COPY.familiesHeading}</Heading>
          <ul className="mt-8 flex flex-col gap-6">
            {families.map((family, i) => (
              <li key={`${family.name}-${i}`}>
                <p className="ks-display text-[1.4rem] leading-snug" lang={langOf(family.name)}>
                  {family.name}
                </p>
                {family.role ? <p className="text-(--ks-ink-soft)">{family.role}</p> : null}
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {message ? (
        families.length > 0 ? (
          <p className="ks-message mt-12" lang={langOf(message)}>
            {message}
          </p>
        ) : (
          <p className="ks-message ks-branched" data-ks-knot lang={langOf(message)}>
            <Branch />
            {message}
          </p>
        )
      ) : null}
    </section>
  );
}

function CountdownSection({ model }: { model: KasavuModel }) {
  const countdown = model.countdown!;
  const event = model.events.find((e) => e.startsAt === countdown.target);
  return (
    <section className="ks-section">
      <div className="ks-branched ks-count-wrap" data-ks-knot>
        <Branch />
        <Countdown
          target={countdown.target}
          label={countdown.label}
          dateText={event ? `${event.dayLabel}, ${event.timeLabel.split(" – ")[0]}` : undefined}
        />
      </div>
    </section>
  );
}

function Events({ model }: { model: KasavuModel }) {
  return (
    <section className="ks-section">
      <Heading>{COPY.eventsHeading}</Heading>
      <ol className="mt-11 flex flex-col gap-12">
        {model.events.map((event) => (
          <li key={event.id} className="ks-event" data-ks-knot>
            <span className="ks-knot-mark" aria-hidden="true" />
            <p className="text-[1rem] text-(--ks-ink-soft)">{event.dayLabel}</p>
            <h3 className="ks-display ks-event-name" lang={langOf(event.name)}>
              {event.name}
            </h3>
            <p className="mt-1 text-[1.06rem] text-(--ks-accent)">{event.timeLabel}</p>
            {event.venueName || event.address ? (
              <div className="mt-4">
                {event.venueName ? <p className="text-[1.08rem] leading-snug">{event.venueName}</p> : null}
                {event.address ? <p className="mt-0.5 leading-snug text-(--ks-ink-soft)">{event.address}</p> : null}
              </div>
            ) : null}
            {event.dressCode ? (
              <p className="mt-3 leading-snug text-(--ks-ink-soft)">
                <span className="text-(--ks-ink)">{COPY.dressCode}:</span> {event.dressCode}
              </p>
            ) : null}
            {event.notes ? <p className="mt-2 leading-snug text-(--ks-ink-soft)">{event.notes}</p> : null}
            <div className="mt-4 flex flex-wrap gap-x-7">
              {event.directionsUrl ? (
                <a className="ks-link" href={event.directionsUrl} target="_blank" rel="noopener noreferrer">
                  {COPY.directions}
                </a>
              ) : null}
              <a className="ks-link" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">
                {COPY.calendar}
              </a>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Story({ model }: { model: KasavuModel }) {
  return (
    <section className="ks-section">
      <Heading>{COPY.storyHeading}</Heading>
      <ol className="mt-11 flex flex-col gap-12">
        {model.story.map((moment, i) => (
          <li key={`${moment.title}-${i}`} className="ks-event" data-ks-knot>
            <span className="ks-knot-mark ks-knot-open" aria-hidden="true" />
            {moment.date ? <p className="text-[1rem] text-(--ks-accent)">{moment.date}</p> : null}
            <h3 className="ks-display ks-story-title">{moment.title}</h3>
            {moment.text ? <p className="mt-2 max-w-[36ch] leading-relaxed text-(--ks-ink-soft)">{moment.text}</p> : null}
            {moment.photo ? (
              <figure className="ks-story-photo mt-5">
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

function Gallery({ model }: { model: KasavuModel }) {
  const count = model.tiles.length;
  return (
    <section className="ks-section">
      <Heading>{COPY.galleryHeading}</Heading>
      <div className="ks-gallery mt-9" data-ks-knot>
        <span className="ks-seg ks-right ks-g-top" aria-hidden="true">
          <i className="ks-zari-h" />
        </span>
        <span className="ks-seg ks-down ks-g-right" aria-hidden="true">
          <i className="ks-zari-vr" />
        </span>
        <span className="ks-seg ks-left ks-g-bottom" aria-hidden="true">
          <i className="ks-zari-hb" />
        </span>
        <ul className="ks-tiles">
          {model.tiles.map((tile, i) => (
            <li key={`${tile.src}-${i}`} className={tile.span === "full" ? "ks-tile-full" : "ks-tile-half"}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={tile.src} alt={`Photo ${i + 1} of ${count}, ${model.displayNames}`} loading="lazy" decoding="async" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Rsvp({ model, preview }: { model: KasavuModel; preview: boolean }) {
  const open = model.rsvp.open || preview;
  return (
    <section className="ks-section" id="rsvp">
      <Heading>{COPY.rsvpHeading}</Heading>
      {model.rsvp.note ? <p className="mt-6 max-w-[34ch] text-[1.08rem] leading-relaxed text-(--ks-ink-soft)">{model.rsvp.note}</p> : null}
      {model.rsvp.deadlineLabel && open ? (
        <p className="mt-2 text-(--ks-accent)">
          {COPY.rsvpDeadlinePrefix} {model.rsvp.deadlineLabel}
        </p>
      ) : null}
      <div className="mt-9 max-w-[26rem]">
        {open ? <KasavuRsvp slug={model.slug} preview={preview} /> : <p className="text-[1.08rem] text-(--ks-ink-soft)">{COPY.rsvpClosed}</p>}
      </div>
    </section>
  );
}

function Compliments({ model }: { model: KasavuModel }) {
  const { title, names } = model.compliments;
  return (
    <section className="ks-section">
      <Heading lang={langOf(title)}>{title}</Heading>
      <ul className={`mt-8 ${names.length > 4 ? "sm:columns-2 sm:gap-x-10" : ""}`}>
        {names.map((name, i) => (
          <li key={`${name}-${i}`} className="ks-display ks-italic break-inside-avoid pb-4 text-[1.3rem] leading-snug" lang={langOf(name)}>
            {name}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Contacts({ model }: { model: KasavuModel }) {
  return (
    <section className="ks-section">
      <Heading>{COPY.contactsHeading}</Heading>
      <ul className="mt-8 flex flex-col gap-7">
        {model.contacts.map((contact, i) => (
          <li key={`${contact.phone}-${i}`}>
            <p className="ks-display text-[1.35rem] leading-tight" lang={langOf(contact.name)}>
              {contact.name}
            </p>
            {contact.label ? <p className="text-(--ks-ink-soft)">{contact.label}</p> : null}
            <div className="mt-1 flex flex-wrap gap-x-7">
              <a className="ks-link" href={contact.tel}>
                {COPY.call}
              </a>
              {contact.whatsapp ? (
                <a className="ks-link" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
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

/** The selvedge ends the way handloom does: in a few loose warp threads. */
function Closing({ model }: { model: KasavuModel }) {
  return (
    <section className="ks-closing">
      <span className="ks-fringe" data-ks-knot aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
      </span>
      <p lang="ml" className="ks-ml text-[clamp(2.6rem,12vw,3.4rem)] leading-[1.25] text-(--ks-accent)">
        {COPY.closingMl}
      </p>
      <p className="ks-display mt-1 text-[clamp(1.4rem,6vw,1.75rem)] leading-snug">{COPY.closing}</p>
      <p className="mt-5 text-(--ks-ink-soft)" lang={langOf(model.displayNames)}>
        {COPY.closingSignoff}, {model.displayNames}
      </p>
    </section>
  );
}
