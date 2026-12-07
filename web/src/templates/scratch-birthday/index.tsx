import type { CSSProperties, ReactNode } from "react";
import type { TemplateProps } from "../kit/types";
import { COPY, paletteVars } from "./config";
import { Countdown } from "./countdown";
import { displayFont, textFont } from "./fonts";
import { toScratchModel, type ScratchModel } from "./model";
import { MotionRoot } from "./motion-root";
import { ScratchRsvp } from "./rsvp";
import { ScratchCard } from "./scratch";
import "./scratch.css";

/**
 * Scratch Card — a lucky scratch card for a grown-up birthday. See DESIGN.md.
 * All content comes from the site (model.ts); palettes and copy from
 * config.ts; the foil from scratch.tsx. Everything except the foil is still
 * print.
 */
export function ScratchBirthday({ site, preview = false, skipIntro = false }: TemplateProps) {
  const model = toScratchModel(site);
  const showHero = model.show("hero");

  return (
    <div className={`sc-root ${skipIntro ? "sc-still" : ""} ${displayFont.variable} ${textFont.variable}`} style={paletteVars(model.colours) as CSSProperties}>
      <MotionRoot>
        <main className="sc-ticket">
          <Head model={model} />
          {showHero ? (
            <div className="sc-part pb-4 pt-0">
              <ScratchCard skip={skipIntro} foil={model.colours.foil} seed={model.slug}>
                <Prize model={model} />
              </ScratchCard>
            </div>
          ) : null}
          {showHero && model.cover ? (
            <div className="sc-part pb-2 pt-6">
              <figure className="sc-photo sc-cover">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={model.cover} alt={model.displayName} decoding="async" />
              </figure>
            </div>
          ) : null}

          {model.show("hosts") || model.show("message") ? <Issued model={model} /> : null}
          {model.show("countdown") && model.countdown ? <CountdownBlock model={model} /> : null}
          {model.show("events") && model.events.length > 0 ? <Events model={model} /> : null}
          {model.show("story") && model.story.length > 0 ? <Story model={model} /> : null}
          {model.show("gallery") && model.gallery.length > 0 ? <Gallery model={model} /> : null}
          {model.show("rsvp") && model.rsvp.enabled ? <Rsvp model={model} preview={preview} /> : null}
          {model.show("compliments") && model.compliments.names.length > 0 ? <Compliments model={model} /> : null}
          {model.show("contacts") && model.contacts.length > 0 ? <Contacts model={model} /> : null}
          <Terms model={model} />
          <Closing model={model} />
          <footer className="sc-part pb-10 pt-0 text-center">
            {/* The platform's own site — on a guest's subdomain, "/" would be this invitation. */}
            <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.in"} className="sc-made">
              {COPY.madeWith}
            </a>
          </footer>
        </main>
      </MotionRoot>
    </div>
  );
}

/* ------------------------------------------------------------------ pieces */

/** A perforated tear line: punched holes across, a notch bitten out of each edge. */
function Perf() {
  return <div className="sc-perf" aria-hidden="true" />;
}

function Heading({ children }: { children: ReactNode }) {
  return <h2 className="sc-display sc-h2">{children}</h2>;
}

function Head({ model }: { model: ScratchModel }) {
  const showHero = model.show("hero");
  return (
    <header className="sc-part sc-head">
      {showHero && model.invocation ? <p className="sc-invocation">{model.invocation}</p> : null}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="sc-brand sc-display">{COPY.brand}</p>
          <p className="text-[0.95rem] text-(--sc-ink-soft)">{COPY.series}</p>
        </div>
        <p className="sc-serial" aria-label={`${COPY.serialPrefix} ${model.series} ${model.serial}`}>
          <span className="text-[0.85rem] text-(--sc-ink-soft)">{COPY.serialPrefix}</span>
          <span className="sc-display">
            {model.series}
            {model.serial}
          </span>
        </p>
      </div>
      {showHero ? <p className="sc-tagline">{model.subtitle ?? COPY.tagline(model.colours.foil.name)}</p> : null}
    </header>
  );
}

function Prize({ model }: { model: ScratchModel }) {
  return (
    <div className="sc-prize">
      <p className="sc-won">{COPY.won}</p>
      <p className="sc-with">{model.withWhom}</p>
      <h1 className="sc-prize-name sc-display" style={{ "--len": model.longestWord } as CSSProperties}>
        {model.prizeName}
      </h1>
      {model.milestone ? (
        <p className="sc-turning">
          {COPY.turning} <span className="sc-age sc-display">{model.milestone}</span>
        </p>
      ) : null}
      {model.prizeWhen ? <p className="sc-when">{model.prizeWhen}</p> : null}
    </div>
  );
}

function Issued({ model }: { model: ScratchModel }) {
  const hosts = model.show("hosts") ? model.hosts : [];
  const message = model.show("message") ? model.message : undefined;
  if (hosts.length === 0 && !message) return null;
  return (
    <section className="sc-part">
      {message ? <p className="sc-message">{message}</p> : null}
      {hosts.length > 0 ? (
        <div className={message ? "mt-8" : ""}>
          <p className="text-[0.95rem] text-(--sc-print)">{COPY.issuedBy}</p>
          <ul className="mt-2 flex flex-col gap-3">
            {hosts.map((host, i) => (
              <li key={`${host.name}-${i}`}>
                <p className="sc-display text-[1.6rem] leading-[1.1] text-(--sc-ink)">{host.name}</p>
                {host.role ? <p className="text-[1rem] text-(--sc-ink-soft)">{host.role}</p> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

function CountdownBlock({ model }: { model: ScratchModel }) {
  const countdown = model.countdown!;
  const event = model.events.find((e) => e.startsAt === countdown.target);
  return (
    <section className="sc-part">
      <Countdown target={countdown.target} label={countdown.label} dateText={event ? `${event.dayLabel}, ${event.timeLabel.split(" – ")[0]}` : undefined} />
    </section>
  );
}

function Events({ model }: { model: ScratchModel }) {
  const numbered = model.events.length > 1;
  return (
    <>
      <Perf />
      <section className="sc-part">
        <Heading>{numbered ? COPY.eventsHeading : COPY.eventsOne}</Heading>
        <ol className="mt-8 flex flex-col gap-9">
          {model.events.map((event, i) => (
            <li key={event.id} className={numbered ? "sc-step" : "sc-step sc-step-one"}>
              {numbered ? (
                <span className="sc-step-no sc-display" aria-label={`${COPY.step} ${i + 1}`}>
                  {i + 1}
                </span>
              ) : null}
              <div className="min-w-0">
                <h3 className="sc-display text-[1.75rem] leading-[1.05] text-(--sc-ink)">{event.name}</h3>
                <p className="mt-1 text-[1.06rem] font-semibold text-(--sc-print)">
                  {event.dayLabel}
                  <br />
                  {event.timeLabel}
                </p>
                {event.venueName || event.address ? (
                  <div className="mt-3">
                    {event.venueName ? <p className="text-[1.06rem] font-semibold leading-snug text-(--sc-ink)">{event.venueName}</p> : null}
                    {event.address ? <p className="text-[1rem] leading-snug text-(--sc-ink-soft)">{event.address}</p> : null}
                  </div>
                ) : null}
                {event.dressCode ? (
                  <p className="mt-2 text-[1rem] leading-snug text-(--sc-ink-soft)">
                    <span className="text-(--sc-ink)">{COPY.dressCode}:</span> {event.dressCode}
                  </p>
                ) : null}
                {event.notes ? <p className="mt-2 max-w-[36ch] text-[1rem] leading-snug text-(--sc-ink-soft)">{event.notes}</p> : null}
                <div className="mt-4 flex flex-wrap gap-2.5">
                  {event.directionsUrl ? (
                    <a className="sc-btn" href={event.directionsUrl} target="_blank" rel="noopener noreferrer">
                      {COPY.directions}
                    </a>
                  ) : null}
                  <a className="sc-btn" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">
                    {COPY.calendar}
                  </a>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}

function Story({ model }: { model: ScratchModel }) {
  return (
    <section className="sc-part">
      <Heading>{COPY.storyHeading}</Heading>
      <ol className="mt-7 flex flex-col">
        {model.story.map((moment, i) => (
          <li key={`${moment.title}-${i}`} className="sc-moment">
            {moment.date ? <p className="sc-display text-[1.25rem] leading-none text-(--sc-print)">{moment.date}</p> : null}
            <div className="min-w-0">
              <h3 className="sc-display text-[1.45rem] leading-[1.1] text-(--sc-ink)">{moment.title}</h3>
              {moment.text ? <p className="mt-1 max-w-[36ch] text-[1rem] leading-relaxed text-(--sc-ink-soft)">{moment.text}</p> : null}
              {moment.photo ? (
                <figure className="sc-photo mt-4 aspect-[4/3]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={moment.photo} alt={moment.title} loading="lazy" decoding="async" />
                </figure>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Gallery({ model }: { model: ScratchModel }) {
  const count = model.gallery.length;
  return (
    <section className="sc-part">
      <Heading>{COPY.galleryHeading}</Heading>
      <ul className="sc-gallery mt-7" data-odd={count % 2 === 1 ? "true" : "false"}>
        {model.gallery.map((src, i) => (
          <li key={`${src}-${i}`} className="sc-photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`Photo ${i + 1} of ${count}, ${model.displayName}`} loading="lazy" decoding="async" />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Rsvp({ model, preview }: { model: ScratchModel; preview: boolean }) {
  const open = model.rsvp.open || preview;
  return (
    <>
      <Perf />
      <section className="sc-part" id="rsvp">
        <div className="sc-stub">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="sc-display text-[2.1rem] leading-none text-(--sc-paper-ink)">{COPY.rsvpHeading}</h2>
            <span className="sc-display text-[1.1rem] text-(--sc-paper-soft)">
              {model.series}
              {model.serial}
            </span>
          </div>
          {open ? <p className="mt-3 max-w-[36ch] text-[1rem] leading-relaxed text-(--sc-paper-soft)">{model.rsvp.note ?? COPY.rsvpLead}</p> : null}
          {open && model.rsvp.deadlineLabel ? (
            <p className="mt-1 text-[1rem] font-semibold text-(--sc-paper-ink)">
              {COPY.rsvpDeadlinePrefix} {model.rsvp.deadlineLabel}
            </p>
          ) : null}
          <div className="mt-7">
            {open ? <ScratchRsvp slug={model.slug} preview={preview} /> : <p className="text-[1.06rem] text-(--sc-paper-ink)">{COPY.rsvpClosed}</p>}
          </div>
        </div>
      </section>
    </>
  );
}

function Compliments({ model }: { model: ScratchModel }) {
  const { title, names } = model.compliments;
  return (
    <section className="sc-part">
      <Heading>{title}</Heading>
      <ul className="mt-6 flex flex-col gap-2.5">
        {names.map((name, i) => (
          <li key={`${name}-${i}`} className="sc-display text-[1.45rem] leading-tight text-(--sc-ink)">
            {name}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Contacts({ model }: { model: ScratchModel }) {
  return (
    <section className="sc-part">
      <Heading>{COPY.contactsHeading}</Heading>
      <ul className="mt-6 flex flex-col gap-6">
        {model.contacts.map((contact) => (
          <li key={`${contact.name}-${contact.phone}`} className="flex flex-col gap-2.5">
            <div>
              <p className="sc-display text-[1.5rem] leading-tight text-(--sc-ink)">{contact.name}</p>
              {contact.label ? <p className="text-[1rem] text-(--sc-ink-soft)">{contact.label}</p> : null}
            </div>
            <div className="flex flex-wrap gap-2.5">
              <a className="sc-btn" href={contact.tel}>
                {COPY.call}
              </a>
              {contact.whatsapp ? (
                <a className="sc-btn" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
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

function Terms({ model }: { model: ScratchModel }) {
  return (
    <section className="sc-part sc-terms-wrap">
      <h2 className="sc-terms-head">{COPY.termsHeading}</h2>
      <ol className="sc-terms">
        {model.terms.map((term) => (
          <li key={term}>{term}</li>
        ))}
      </ol>
    </section>
  );
}

function Closing({ model }: { model: ScratchModel }) {
  return (
    <section className="sc-part sc-closing">
      <p className="sc-display text-[clamp(2.3rem,11vw,3.1rem)] leading-[0.98] text-(--sc-ink)">{COPY.closing}</p>
      <p className="mt-4 text-[1.05rem] text-(--sc-ink-soft)">
        {COPY.closingSignoff}, {model.displayName}
      </p>
    </section>
  );
}
