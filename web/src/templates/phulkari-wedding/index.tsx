import type { CSSProperties, ReactNode } from "react";
import type { TemplateProps } from "../kit/types";
import { COPY, paletteVars, TIMING, type Thread } from "./config";
import { Countdown } from "./countdown";
import { BaghField } from "./field";
import { displayFont, textFont } from "./fonts";
import { toPhulkariModel, type PhulkariEvent, type PhulkariModel } from "./model";
import { MotionRoot } from "./motion-root";
import { Lozenge, paletteTiles, Star, StitchRule } from "./ornaments";
import { PhulkariRsvp } from "./rsvp";
import "./phulkari.css";

/**
 * Phulkari — a Punjabi wedding invitation on khaddar, with a bagh that
 * stitches itself. See DESIGN.md. All content comes from the site (model.ts);
 * palettes, copy and timing from config.ts.
 */
export function PhulkariWedding({ site, preview = false, skipIntro = false }: TemplateProps) {
  const model = toPhulkariModel(site);
  const { colours } = model;
  const rootStyle = { ...paletteVars(colours), ...paletteTiles(colours) } as CSSProperties;
  const showHero = model.show("hero");

  return (
    <div className={`pk-root ${skipIntro ? "pk-still" : ""} ${displayFont.variable} ${textFont.variable}`} style={rootStyle}>
      <MotionRoot>
        <div className="pk-layout">
          {showHero && model.invocation ? (
            <p className="pk-invocation pk-fade" lang={model.invocationLang} style={delay(TIMING.invocation)}>
              {model.invocation}
            </p>
          ) : null}

          <div className="pk-aside">
            <div className="pk-field">
              <BaghField motif={colours.motif} nazar={colours.nazar} seed={model.slug} />
              {showHero && model.patternPhoto ? (
                // The couple in a window of the bagh — surfaces once the stitching is done (phulkari.css).
                // eslint-disable-next-line @next/next/no-img-element
                <img className="pk-window" src={model.patternPhoto} alt={model.displayNames} decoding="async" fetchPriority="high" />
              ) : null}
              <span className="pk-hashiya pk-hashiya-v pk-hashiya-sew" style={delay(TIMING.hashiya)} aria-hidden="true" />
            </div>
            <span className="pk-hashiya pk-hashiya-h pk-hashiya-sew" style={delay(TIMING.hashiya)} aria-hidden="true" />
          </div>

          <div className="pk-main">
            {showHero ? <Hero model={model} /> : null}
            {showHero && model.cover ? <Cover src={model.cover} alt={model.displayNames} /> : null}
            {model.show("hosts") || model.show("message") ? <Blessings model={model} /> : null}
            {model.show("countdown") && model.countdown ? <CountdownBand model={model} /> : null}
            {model.show("story") && model.story.length > 0 ? <Story model={model} /> : null}
            {model.show("events") && model.events.length > 0 ? <Events events={model.events} /> : null}
            {model.show("gallery") && model.tiles.length > 0 ? <Gallery model={model} /> : null}
            {model.show("rsvp") && model.rsvp.enabled ? <Rsvp model={model} preview={preview} /> : null}
            {model.show("compliments") && model.compliments.names.length > 0 ? <Compliments model={model} /> : null}
            {model.show("contacts") && model.contacts.length > 0 ? <Contacts model={model} /> : null}
            <Closing model={model} />
            <footer className="pk-section pk-footer pb-10 pt-2">
              {/* The platform's own site — on a guest's subdomain, "/" would be this invitation. */}
              <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.in"} className="pk-made">
                {COPY.madeWith}
              </a>
            </footer>
          </div>
        </div>
      </MotionRoot>
    </div>
  );
}

/* ------------------------------------------------------------------ pieces */

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

function Heading({ children, centred = false, accent = "magenta" }: { children: ReactNode; centred?: boolean; accent?: Thread }) {
  return (
    <div className={`flex flex-col gap-3 ${centred ? "items-center text-center" : "items-start"}`}>
      <h2 className="pk-display pk-h2">{children}</h2>
      <StitchRule accent={accent} />
    </div>
  );
}

function Hero({ model }: { model: PhulkariModel }) {
  const [first, second] = model.names;
  const nameStyle = { "--len": model.longestWord } as CSSProperties;
  const beats = TIMING.beats;

  return (
    <header className="pk-hero pk-section">
      <h1 className="pk-names" style={nameStyle}>
        {second ? (
          <>
            <span className="pk-satin pk-sew pk-sew-ltr pk-name" style={delay(TIMING.firstName)}>
              {first}
            </span>
            <span className="pk-and pk-beat" style={delay(TIMING.star)} aria-hidden="true">
              <Star size={40} threads={["gold", model.colours.accents[1] ?? "magenta"]} />
            </span>
            <span className="sr-only"> {COPY.and} </span>
            <span className="pk-satin pk-sew pk-sew-rtl pk-name" style={delay(TIMING.secondName)}>
              {second}
            </span>
          </>
        ) : (
          <span className="pk-satin pk-sew pk-sew-ltr pk-name" style={delay(TIMING.firstName)}>
            {first}
          </span>
        )}
      </h1>

      {model.subtitle ? (
        <p className="pk-beat pk-subtitle" style={delay(beats[0])}>
          {model.subtitle}
        </p>
      ) : null}
      {model.dateRange ? (
        <p className="pk-beat pk-display mt-6 text-[clamp(1.35rem,5.6vw,1.6rem)] leading-snug text-(--pk-gold)" style={delay(beats[1])}>
          {model.dateRange}
        </p>
      ) : null}
      {model.placeLine ? (
        <p className="pk-beat mt-1 text-[1.1rem] text-(--pk-ink-soft)" style={delay(beats[2])}>
          {model.placeLine}
        </p>
      ) : null}
    </header>
  );
}

function Cover({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="pk-section pt-0">
      <figure className="pk-patch pk-cover">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} decoding="async" className="h-full w-full object-cover" />
        <Star size={26} threads={["gold", "green"]} lines={0} className="pk-corner pk-corner-tl" />
        <Star size={26} threads={["gold", "green"]} lines={0} className="pk-corner pk-corner-br" />
      </figure>
    </div>
  );
}

function Blessings({ model }: { model: PhulkariModel }) {
  const families = model.show("hosts") ? model.family : [];
  const message = model.show("message") ? model.message : undefined;
  if (families.length === 0 && !message) return null;

  return (
    <section className="pk-section pk-centre">
      {families.length > 0 ? (
        <>
          <p className="text-[1.08rem] text-(--pk-gold)">{COPY.familiesHeading}</p>
          <ul className="mt-7 flex flex-col items-center gap-6 lg:items-start">
            {families.map((family, i) => (
              <li key={`${family.name}-${i}`} className="flex flex-col items-center gap-1 lg:items-start">
                {i > 0 ? <Lozenge className="mb-5" /> : null}
                <p className="pk-display text-[1.45rem] leading-[1.2] text-(--pk-ink)">{family.name}</p>
                {family.role ? <p className="text-[1rem] text-(--pk-ink-soft)">{family.role}</p> : null}
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {message ? <p className={`pk-message ${families.length ? "mt-12" : ""}`}>{message}</p> : null}
    </section>
  );
}

function CountdownBand({ model }: { model: PhulkariModel }) {
  const countdown = model.countdown!;
  const event = model.events.find((e) => e.startsAt === countdown.target);
  return (
    <section className="pk-band">
      <Countdown
        target={countdown.target}
        label={countdown.label}
        dateText={event ? `${event.dayLabel}, ${event.timeLabel.split(" – ")[0]}` : undefined}
      />
    </section>
  );
}

function Story({ model }: { model: PhulkariModel }) {
  return (
    <section className="pk-section">
      <Heading>{COPY.storyHeading}</Heading>
      <ol className="pk-story mt-10">
        {model.story.map((moment, i) => (
          <li key={`${moment.title}-${i}`} className="pk-moment">
            <Star size={22} threads={["gold", model.colours.accents[(i % 2) + 1] ?? "green"]} lines={0} className="pk-moment-star" />
            {moment.date ? <p className="text-[1rem] text-(--pk-gold)">{moment.date}</p> : null}
            <h3 className="pk-display mt-1 text-[1.6rem] leading-[1.15] text-(--pk-ink)">{moment.title}</h3>
            {moment.text ? <p className="mt-2 max-w-[34ch] text-[1.06rem] leading-[1.65] text-(--pk-ink-soft)">{moment.text}</p> : null}
            {moment.photo ? (
              <figure className="pk-patch pk-story-photo mt-5">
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

function Events({ events }: { events: PhulkariEvent[] }) {
  return (
    <section className="pk-section">
      <Heading accent="green">{COPY.eventsHeading}</Heading>
      <div className="mt-10 flex flex-col gap-6">
        {events.map((event) => (
          <article
            key={event.id}
            className="pk-event"
            style={{ "--accent": `var(--pk-${event.accent})`, "--accent-run": `var(--pk-run-${event.accent})` } as CSSProperties}
          >
            <p className="pk-date-tag" aria-label={event.dayLabel}>
              <span className="text-[0.9rem] leading-none text-(--pk-ink-soft)">{event.date.weekdayShort}</span>
              <span className="pk-display text-[2.3rem] leading-[0.95] text-(--pk-ink)">{event.date.day}</span>
              <span className="text-[0.95rem] leading-none text-(--pk-ink-soft)">{event.date.monthShort}</span>
            </p>
            <div className="min-w-0">
              <h3 className="pk-display text-[1.6rem] leading-[1.12] text-(--pk-ink)">{event.name}</h3>
              <p className="mt-1.5 text-[1.05rem] text-(--pk-gold)">{event.timeLabel}</p>
              {event.venueName || event.address ? (
                <div className="mt-4">
                  {event.venueName ? <p className="text-[1.06rem] font-medium leading-snug text-(--pk-ink)">{event.venueName}</p> : null}
                  {event.address ? <p className="mt-0.5 text-[1rem] leading-snug text-(--pk-ink-soft)">{event.address}</p> : null}
                </div>
              ) : null}
              {event.dressCode ? (
                <p className="mt-3 text-[1rem] leading-snug text-(--pk-ink-soft)">
                  <span className="text-(--pk-ink)">{COPY.dressCode}:</span> {event.dressCode}
                </p>
              ) : null}
              {event.notes ? <p className="mt-2 text-[1rem] leading-snug text-(--pk-ink-soft)">{event.notes}</p> : null}
            </div>
            <div className="pk-event-actions">
              {event.directionsUrl ? (
                <a className="pk-btn" href={event.directionsUrl} target="_blank" rel="noopener noreferrer">
                  {COPY.directions}
                </a>
              ) : null}
              <a className="pk-btn" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">
                {COPY.calendar}
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Gallery({ model }: { model: PhulkariModel }) {
  const count = model.tiles.length;
  return (
    <section className="pk-section">
      <Heading accent="saffron">{COPY.galleryHeading}</Heading>
      <ul className="pk-gallery mt-10">
        {model.tiles.map((tile, i) => (
          <li key={`${tile.src}-${i}`} className={`pk-patch ${tile.span === "full" ? "pk-tile-full" : "pk-tile-half"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={tile.src}
              alt={`Photo ${i + 1} of ${count}, ${model.displayNames}`}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Rsvp({ model, preview }: { model: PhulkariModel; preview: boolean }) {
  const open = model.rsvp.open || preview;
  return (
    <section className="pk-section" id="rsvp">
      <Heading>{COPY.rsvpHeading}</Heading>
      {model.rsvp.note ? <p className="mt-6 max-w-[34ch] text-[1.08rem] leading-relaxed text-(--pk-ink-soft)">{model.rsvp.note}</p> : null}
      {model.rsvp.deadlineLabel && open ? (
        <p className="mt-3 text-[1.05rem] text-(--pk-gold)">
          {COPY.rsvpDeadlinePrefix} {model.rsvp.deadlineLabel}
        </p>
      ) : null}
      <div className="mt-9 max-w-[26rem]">
        {open ? <PhulkariRsvp slug={model.slug} preview={preview} /> : <p className="text-[1.08rem] text-(--pk-ink-soft)">{COPY.rsvpClosed}</p>}
      </div>
    </section>
  );
}

function Compliments({ model }: { model: PhulkariModel }) {
  const { title, names } = model.compliments;
  return (
    <section className="pk-section">
      <Heading accent="saffron">{title}</Heading>
      <ul className={`mt-8 ${names.length > 3 ? "sm:columns-2 sm:gap-x-10" : ""}`}>
        {names.map((name, i) => (
          <li key={`${name}-${i}`} className="pk-display break-inside-avoid pb-5 text-[1.35rem] leading-tight text-(--pk-ink)">
            {name}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Contacts({ model }: { model: PhulkariModel }) {
  return (
    <section className="pk-section">
      <Heading accent="green">{COPY.contactsHeading}</Heading>
      <ul className="mt-8 flex flex-col gap-7">
        {model.contacts.map((contact) => (
          <li key={`${contact.name}-${contact.phone}`} className="flex flex-col gap-3">
            <div>
              <p className="pk-display text-[1.35rem] leading-tight text-(--pk-ink)">{contact.name}</p>
              {contact.label ? <p className="text-[1rem] text-(--pk-ink-soft)">{contact.label}</p> : null}
            </div>
            <div className="flex flex-wrap gap-3">
              <a className="pk-btn" href={contact.tel}>
                {COPY.call}
              </a>
              {contact.whatsapp ? (
                <a className="pk-btn" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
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

function Closing({ model }: { model: PhulkariModel }) {
  return (
    <section className="pk-section pk-centre pk-closing">
      <Star size={96} threads={["gold", model.colours.accents[1] ?? "magenta"]} lines={5} />
      <p lang="pa" className="pk-display mt-7 text-[clamp(2.2rem,10vw,2.9rem)] leading-[1.2] text-(--pk-gold)">
        {COPY.closingPa}
      </p>
      <p className="mt-2 text-[1.15rem] text-(--pk-ink)">{COPY.closing}</p>
      <p className="mt-6 text-[1.05rem] text-(--pk-ink-soft)">
        {COPY.closingSignoff}, {model.displayNames}
      </p>
    </section>
  );
}
