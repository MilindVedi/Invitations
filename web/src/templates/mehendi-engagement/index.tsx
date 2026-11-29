import type { CSSProperties, ReactNode } from "react";
import type { KitEvent } from "../kit/model";
import type { TemplateProps } from "../kit/types";
import { COPY, paletteFor, paletteVars } from "./config";
import { Countdown } from "./countdown";
import { displayFont, textFont } from "./fonts";
import { MehendiHero } from "./hero";
import { toMehendiModel, type MehendiModel } from "./model";
import { grainTile, KERI_MASK, KERI_PATH, KeriMark, kanganTile, kanganTileVertical, PeacockPair, Tikki, vineTile, VineFlower } from "./ornaments";
import { MehendiRsvp } from "./rsvp";
import { MotionShell } from "./shell";
import "./mehendi.css";

/**
 * Mehendi — an engagement invitation drawn as henna on skin, read like a
 * bride's hand: the palm (hero mandala), the wrist (kangan band), the forearm
 * (everything else, along a henna vine). See DESIGN.md.
 */
export function MehendiEngagement({ site, preview = false, skipIntro = false }: TemplateProps) {
  const model = toMehendiModel(site);
  const palette = paletteFor(model.palette);
  const showHero = model.show("hero");
  const rootStyle = {
    ...paletteVars(palette),
    "--mh-vine": vineTile(palette.line),
    "--mh-kangan": kanganTile(palette.line),
    "--mh-kangan-v": kanganTileVertical(palette.line),
    "--mh-grain": grainTile(palette.grain),
    "--mh-keri-mask": KERI_MASK,
  } as CSSProperties;

  return (
    <div className={`mh-root ${displayFont.variable} ${textFont.variable}`} style={rootStyle}>
      <MotionShell>
        <div className={`mh-layout ${showHero ? "mh-has-palm" : ""}`}>
          {showHero ? (
            <div className="mh-palm">
              <MehendiHero
                names={model.names}
                title={model.title}
                subtitle={model.subtitle}
                invocation={model.invocation}
                invocationLang={model.invocationLang}
                cover={model.cover}
                dateLine={model.dateLine}
                placeLine={model.placeLine}
                hidden={model.hidden}
                foundLine={model.foundLine}
                nameScale={model.nameScale}
                skipIntro={skipIntro}
              />
            </div>
          ) : null}

          <div className="mh-forearm">
            {showHero ? <div className="mh-wrist" aria-hidden="true" /> : null}
            <main className="mh-arm">
              {!showHero ? (
                <h1 className="mh-display mh-arm-title">{model.names.length === 2 ? `${model.names[0]} & ${model.names[1]}` : model.title}</h1>
              ) : null}
              <Blessings model={model} />
              {model.show("events") && model.events.length > 0 ? <Events events={model.events} /> : null}
              {model.show("countdown") && model.countdown && model.untilLabel ? (
                <section className="mh-section mh-section-center">
                  <Countdown
                    target={model.countdown.target}
                    untilLabel={model.untilLabel}
                    dateText={model.countdownEvent ? `${model.countdownEvent.dayLabel}, ${model.countdownEvent.timeLabel.split(" – ")[0]}` : undefined}
                  />
                </section>
              ) : null}
              {model.show("story") && model.story.length > 0 ? <Story model={model} /> : null}
              {model.show("gallery") && model.gallery.length > 0 ? <Gallery photos={model.gallery} names={model.names} /> : null}
              {model.show("rsvp") && model.rsvp.enabled ? <Rsvp model={model} preview={preview} /> : null}
              {model.show("compliments") && model.compliments.names.length > 0 ? <Compliments model={model} /> : null}
              {model.show("contacts") && model.contacts.length > 0 ? <Contacts model={model} /> : null}
              <Closing model={model} />
            </main>
            <footer className="mh-footer">
              {/* The platform's own site — on a guest's subdomain, "/" would be this invitation. */}
              <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.com"}>{COPY.madeWith}</a>
            </footer>
          </div>
        </div>
      </MotionShell>
    </div>
  );
}

/* ------------------------------------------------------------------ pieces */

function Heading({ children }: { children: ReactNode }) {
  return (
    <div className="mh-head">
      <KeriMark className="mh-head-keri" />
      <h2 className="mh-display mh-h2">{children}</h2>
    </div>
  );
}

function Blessings({ model }: { model: MehendiModel }) {
  const families = model.show("hosts") ? model.family : [];
  const message = model.show("message") ? model.message : undefined;
  if (families.length === 0 && !message) return null;
  return (
    <section className="mh-section">
      {families.length > 0 ? (
        <>
          <Heading>{COPY.blessingsHeading}</Heading>
          <ul className="mt-6 flex flex-col gap-5">
            {families.map((family, i) => (
              <li key={`${family.name}-${i}`}>
                <p className="mh-family">{family.name}</p>
                {family.role ? <p className="text-[0.95rem] text-(--mh-ink-soft)">{family.role}</p> : null}
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {message ? <p className={`mh-message ${families.length ? "mt-9" : ""}`}>{message}</p> : null}
    </section>
  );
}

function Events({ events }: { events: KitEvent[] }) {
  return (
    <section className="mh-section">
      <Heading>{COPY.eventsHeading}</Heading>
      <div className="mt-8 flex flex-col">
        {events.map((event) => (
          <article key={event.id} className="mh-event">
            <div className="mh-event-top">
              <Tikki className="mh-tikki-sm">
                <span className="mh-display mh-tikki-day">{event.date.day}</span>
                <span className="mh-tikki-mon">{event.date.monthShort}</span>
              </Tikki>
              <div className="min-w-0">
                <h3 className="mh-display mh-h3">{event.name}</h3>
                <p className="mt-1 text-[0.98rem] text-(--mh-ink)">{event.dayLabel}</p>
                <p className="mh-time">{event.timeLabel}</p>
              </div>
            </div>
            <div className="mh-event-body">
              {event.venueName ? <p className="mh-venue">{event.venueName}</p> : null}
              {event.address ? <p className="text-[0.95rem] text-(--mh-ink-soft)">{event.address}</p> : null}
              {event.dressCode ? (
                <p className="mt-3 text-[0.95rem]">
                  <span className="text-(--mh-ink-soft)">{COPY.dressCode}</span> {event.dressCode}
                </p>
              ) : null}
              {event.notes ? <p className="mh-note">{event.notes}</p> : null}
              <div className="mt-5 flex flex-wrap gap-2.5">
                {event.directionsUrl ? (
                  <a className="mh-btn" href={event.directionsUrl} target="_blank" rel="noopener noreferrer">
                    {COPY.directions}
                  </a>
                ) : null}
                <a className="mh-btn" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">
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

function Story({ model }: { model: MehendiModel }) {
  return (
    <section className="mh-section">
      <Heading>{COPY.storyHeading}</Heading>
      <ol className="mt-8 flex flex-col gap-14">
        {model.story.map((moment, i) => (
          <li key={`${moment.title}-${i}`} className="mh-moment">
            {moment.photo ? (
              <div className={`mh-keri ${i % 2 ? "mh-keri-right" : ""}`}>
                <div className="mh-keri-window">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={moment.photo} alt={moment.title} loading="lazy" decoding="async" />
                </div>
                <svg className="mh-keri-line" viewBox="-6 -6 112 142" aria-hidden="true">
                  <path d={KERI_PATH} fill="none" stroke="var(--mh-line)" strokeWidth="1.1" vectorEffect="non-scaling-stroke" />
                  <path d={KERI_PATH} transform="translate(50 64) scale(1.07) translate(-50 -64)" fill="none" stroke="var(--mh-line)" strokeWidth="2" strokeDasharray="0 6" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                </svg>
              </div>
            ) : null}
            <div className="mh-moment-text">
              <VineFlower className="mh-moment-flower" />
              {moment.date ? <p className="mh-moment-date">{moment.date}</p> : null}
              <h3 className="mh-display mh-h3">{moment.title}</h3>
              {moment.text ? <p className="mt-2 max-w-[34ch] text-(--mh-ink-soft)">{moment.text}</p> : null}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Gallery({ photos, names }: { photos: string[]; names: string[] }) {
  const who = names.join(" and ");
  return (
    <section className="mh-section">
      <Heading>{COPY.galleryHeading}</Heading>
      <div className={`mh-strip ${photos.length === 1 ? "mh-strip-single" : ""}`} tabIndex={0} aria-label={COPY.galleryHeading}>
        {photos.map((src, i) => (
          <figure key={`${src}-${i}`} className="mh-finger">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={who ? `${who}, photograph ${i + 1} of ${photos.length}` : `Photograph ${i + 1} of ${photos.length}`} loading="lazy" decoding="async" draggable={false} />
          </figure>
        ))}
      </div>
      {photos.length > 1 ? <p className="mh-strip-hint">{COPY.galleryHint}</p> : null}
    </section>
  );
}

function Rsvp({ model, preview }: { model: MehendiModel; preview: boolean }) {
  return (
    <section className="mh-section">
      <Heading>{COPY.rsvpHeading}</Heading>
      {model.rsvp.note ? <p className="mt-4 max-w-[34ch] text-(--mh-ink-soft)">{model.rsvp.note}</p> : null}
      {model.rsvp.deadlineLabel && model.rsvp.open ? (
        <p className="mh-time mt-2">
          {COPY.rsvpDeadlinePrefix} {model.rsvp.deadlineLabel}
        </p>
      ) : null}
      <div className="mt-8">
        {model.rsvp.open ? <MehendiRsvp slug={model.slug} preview={preview} /> : <p className="mh-closed">{COPY.rsvpClosed}</p>}
      </div>
    </section>
  );
}

function Compliments({ model }: { model: MehendiModel }) {
  const { title, names } = model.compliments;
  return (
    <section className="mh-section">
      <Heading>{title}</Heading>
      <ul className={`mt-6 ${names.length > 4 ? "sm:columns-2 sm:gap-x-10" : ""}`}>
        {names.map((name, i) => (
          <li key={`${name}-${i}`} className="mh-family break-inside-avoid pb-4">
            {name}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Contacts({ model }: { model: MehendiModel }) {
  return (
    <section className="mh-section">
      <Heading>{COPY.contactsHeading}</Heading>
      <ul className="mt-6 flex flex-col gap-6">
        {model.contacts.map((contact, i) => (
          <li key={`${contact.phone}-${i}`}>
            <p className="mh-family">{contact.name}</p>
            {contact.label ? <p className="text-[0.95rem] text-(--mh-ink-soft)">{contact.label}</p> : null}
            <div className="mt-3 flex flex-wrap gap-2.5">
              <a className="mh-btn" href={contact.tel}>
                {COPY.call}
              </a>
              {contact.whatsapp ? (
                <a className="mh-btn" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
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

function Closing({ model }: { model: MehendiModel }) {
  const signed = model.names.length === 2 ? `${model.names[0]} & ${model.names[1]}` : model.names[0] ?? model.title;
  return (
    <section className="mh-closing">
      <PeacockPair className="mh-peacocks" />
      <p className="mh-display mh-closing-line">{COPY.closing}</p>
      <p className="mt-4 text-(--mh-ink-soft)">
        {COPY.closingSignoff} <span className="text-(--mh-ink)">{signed}</span>
      </p>
    </section>
  );
}
