import type { CSSProperties, ReactNode } from "react";
import type { TemplateProps } from "../kit/types";
import { COPY, paletteVars, TIMING } from "./config";
import { Countdown } from "./countdown";
import { displayFont, textFont } from "./fonts";
import { toAnguthiModel, type AnguthiModel } from "./model";
import { MotionRoot } from "./motion-root";
import { Emblem, HeroRings } from "./rings";
import { AnguthiRsvp } from "./rsvp";
import { OpenButton, RingStage } from "./stage";
import "./anguthi.css";

/**
 * Anguthi — a modern ring-ceremony invitation: two rings glide in and
 * interlock, the names are engraved inside them and the date is punched
 * beneath like a hallmark. See DESIGN.md. All content comes from the site
 * (model.ts); palettes, copy and timing from config.ts.
 */
export function AnguthiEngagement({ site, preview = false, skipIntro = false }: TemplateProps) {
  const model = toAnguthiModel(site);
  const showHero = model.show("hero");

  return (
    <RingStage
      gate={showHero && !skipIntro}
      settleMs={model.beats.settle}
      className={`ag-root ${displayFont.variable} ${textFont.variable}`}
      style={paletteVars(model.colours) as CSSProperties}
    >
      <MotionRoot>
        {showHero ? <Hero model={model} /> : null}

        <main className="ag-col">
          {showHero && model.cover ? (
            <figure className="ag-plate ag-cover">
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
            <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.in"} className="ag-made">
              {COPY.madeWith}
            </a>
          </footer>
        </main>
      </MotionRoot>
    </RingStage>
  );
}

/* ------------------------------------------------------------------ pieces */

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/** The interlocked rings between hairlines: every section opens with them. */
function Divider() {
  return (
    <div className="ag-divider" aria-hidden="true">
      <Emblem />
    </div>
  );
}

function Section({ title, children, id, wide = false }: { title?: ReactNode; children: ReactNode; id?: string; wide?: boolean }) {
  return (
    <section className={`ag-section ${wide ? "ag-section-wide" : ""}`} id={id}>
      <Divider />
      {title ? <h2 className="ag-display ag-h2">{title}</h2> : null}
      {children}
    </section>
  );
}

function Hero({ model }: { model: AnguthiModel }) {
  const [first, second] = model.names;
  const { beats } = model;
  return (
    <header className="ag-hero">
      {model.invocation ? <p className="ag-invocation">{model.invocation}</p> : null}

      <div className="ag-stage">
        <span className="ag-ticks" aria-hidden="true" />
        <HeroRings engraving={model.engraving} start={beats.engraveA} startB={beats.engraveB} step={beats.step} />
        <OpenButton label={COPY.open} />
      </div>

      {model.hallmark ? (
        <p className="ag-hallmark" role="img" aria-label={model.hallmark.label}>
          <span className="ag-stamp ag-stamp-day" style={delay(beats.stamps)}>
            {model.hallmark.day}
          </span>
          <span className="ag-stamp ag-stamp-month" style={delay(beats.stamps + TIMING.stampGap)}>
            {model.hallmark.month}
          </span>
          <span className="ag-stamp ag-stamp-year" style={delay(beats.stamps + 2 * TIMING.stampGap)}>
            {model.hallmark.year}
          </span>
        </p>
      ) : null}

      <h1
        className={`ag-display ag-names ag-after ${second ? "" : "ag-names-single"}`}
        data-ag-names
        tabIndex={-1}
        style={{ "--len": model.longestWord, ...delay(beats.after) } as CSSProperties}
      >
        {second ? (
          <>
            <span className="ag-name">{first}</span>
            <span className="ag-amp" aria-hidden="true">
              &amp;
            </span>
            <span className="sr-only"> {COPY.and} </span>
            <span className="ag-name">{second}</span>
          </>
        ) : (
          <span className="ag-name">{first}</span>
        )}
      </h1>

      {model.subtitle ? (
        <p className="ag-after ag-subtitle" style={delay(beats.after + TIMING.afterGap)}>
          {model.subtitle}
        </p>
      ) : null}
      {model.dateRange || model.placeLine ? (
        <div className="ag-after ag-hero-meta" style={delay(beats.after + 2 * TIMING.afterGap)}>
          {model.dateRange ? <p className="text-(--ag-accent)">{model.dateRange}</p> : null}
          {model.placeLine ? <p>{model.placeLine}</p> : null}
        </div>
      ) : null}

    </header>
  );
}

function Families({ model }: { model: AnguthiModel }) {
  const families = model.show("hosts") ? model.family : [];
  const message = model.show("message") ? model.message : undefined;
  if (families.length === 0 && !message) return null;

  return (
    <Section>
      {message ? <p className="ag-message">{message}</p> : null}
      {families.length > 0 ? (
        <div className={message ? "mt-12" : ""}>
          <p className="text-[1rem] text-(--ag-accent)">{COPY.familiesHeading}</p>
          <ul className="ag-families mt-6">
            {families.map((family, i) => (
              <li key={`${family.name}-${i}`}>
                <p className="ag-display text-[1.5rem] leading-snug">{family.name}</p>
                {family.role ? <p className="mt-0.5 text-[0.98rem] text-(--ag-ink-soft)">{family.role}</p> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </Section>
  );
}

function CountdownSection({ model }: { model: AnguthiModel }) {
  const countdown = model.countdown!;
  const event = model.events.find((e) => e.startsAt === countdown.target);
  return (
    <Section>
      <Countdown target={countdown.target} label={countdown.label} dateText={event ? `${event.dayLabel}, ${event.timeLabel.split(" – ")[0]}` : undefined} />
    </Section>
  );
}

function Events({ model }: { model: AnguthiModel }) {
  return (
    <Section title={model.events.length > 1 ? COPY.eventsHeadingMany : COPY.eventsHeading}>
      <ol className="ag-entries">
        {model.events.map((event) => (
          <li key={event.id} className="ag-entry">
            <h3 className="ag-display ag-entry-name">{event.name}</h3>
            <dl className="ag-spec">
              <div>
                <dt>{COPY.specDate}</dt>
                <dd>{event.dayLabel}</dd>
              </div>
              <div>
                <dt>{COPY.specTime}</dt>
                <dd>{event.timeLabel}</dd>
              </div>
              {event.venueName || event.address ? (
                <div>
                  <dt>{COPY.specVenue}</dt>
                  <dd>
                    {event.venueName ? <span className="block">{event.venueName}</span> : null}
                    {event.address ? <span className="block text-(--ag-ink-soft)">{event.address}</span> : null}
                  </dd>
                </div>
              ) : null}
              {event.dressCode ? (
                <div>
                  <dt>{COPY.specDress}</dt>
                  <dd>{event.dressCode}</dd>
                </div>
              ) : null}
              {event.notes ? (
                <div>
                  <dt>{COPY.specNote}</dt>
                  <dd>{event.notes}</dd>
                </div>
              ) : null}
            </dl>
            <div className="mt-3 flex flex-wrap gap-x-7">
              {event.directionsUrl ? (
                <a className="ag-link" href={event.directionsUrl} target="_blank" rel="noopener noreferrer">
                  {COPY.directions}
                </a>
              ) : null}
              <a className="ag-link" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">
                {COPY.calendar}
              </a>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

function Story({ model }: { model: AnguthiModel }) {
  return (
    <Section title={COPY.storyHeading}>
      <ol className="ag-story">
        {model.story.map((moment, i) => (
          <li key={`${moment.title}-${i}`} className="ag-moment">
            {moment.date ? <p className="text-[0.98rem] text-(--ag-accent)">{moment.date}</p> : null}
            <h3 className="ag-display ag-moment-title">{moment.title}</h3>
            {moment.text ? <p className="mt-2 max-w-[36ch] leading-relaxed text-(--ag-ink-soft)">{moment.text}</p> : null}
            {moment.photo ? (
              <figure className="ag-plate ag-story-photo mt-5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={moment.photo} alt={moment.title} loading="lazy" decoding="async" />
              </figure>
            ) : null}
          </li>
        ))}
      </ol>
    </Section>
  );
}

function Gallery({ model }: { model: AnguthiModel }) {
  const count = model.tiles.length;
  return (
    <Section title={COPY.galleryHeading} wide>
      <ul className="ag-tiles">
        {model.tiles.map((tile, i) => (
          <li key={`${tile.src}-${i}`} className={`ag-plate ${tile.span === "full" ? "ag-tile-full" : "ag-tile-half"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={tile.src} alt={`Photo ${i + 1} of ${count}, ${model.displayNames}`} loading="lazy" decoding="async" />
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Rsvp({ model, preview }: { model: AnguthiModel; preview: boolean }) {
  const open = model.rsvp.open || preview;
  return (
    <Section title={COPY.rsvpHeading} id="rsvp">
      {model.rsvp.note ? <p className="mx-auto mt-5 max-w-[34ch] text-[1.06rem] leading-relaxed text-(--ag-ink-soft)">{model.rsvp.note}</p> : null}
      {model.rsvp.deadlineLabel && open ? (
        <p className="mt-2 text-(--ag-accent)">
          {COPY.rsvpDeadlinePrefix} {model.rsvp.deadlineLabel}
        </p>
      ) : null}
      <div className="ag-form-wrap">
        {open ? <AnguthiRsvp slug={model.slug} preview={preview} /> : <p className="text-center text-[1.06rem] text-(--ag-ink-soft)">{COPY.rsvpClosed}</p>}
      </div>
    </Section>
  );
}

function Compliments({ model }: { model: AnguthiModel }) {
  const { title, names } = model.compliments;
  return (
    <Section title={title}>
      <ul className="ag-compliments">
        {names.map((name, i) => (
          <li key={`${name}-${i}`} className="ag-display">
            {name}
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Contacts({ model }: { model: AnguthiModel }) {
  return (
    <Section title={COPY.contactsHeading}>
      <ul className="mt-8 flex flex-col gap-7">
        {model.contacts.map((contact, i) => (
          <li key={`${contact.phone}-${i}`}>
            <p className="ag-display text-[1.45rem] leading-tight">{contact.name}</p>
            {contact.label ? <p className="text-[0.98rem] text-(--ag-ink-soft)">{contact.label}</p> : null}
            <div className="mt-1 flex flex-wrap justify-center gap-x-7">
              <a className="ag-link" href={contact.tel}>
                {COPY.call}
              </a>
              {contact.whatsapp ? (
                <a className="ag-link" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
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

function Closing({ model }: { model: AnguthiModel }) {
  return (
    <section className="ag-closing">
      <Emblem className="ag-emblem-large" />
      <p className="ag-display mt-8 text-[clamp(1.9rem,7.6vw,2.5rem)] leading-tight">{COPY.closing}</p>
      <p className="mt-4 text-(--ag-ink-soft)">
        {COPY.closingSignoff}, {model.displayNames}
      </p>
    </section>
  );
}
