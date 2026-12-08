import type { CSSProperties, ReactNode } from "react";
import type { KitEvent } from "../kit/model";
import type { TemplateProps } from "../kit/types";
import { COPY, paletteVars, timingVars } from "./config";
import { Countdown } from "./countdown";
import { displayFont, textFont } from "./fonts";
import { toChaabiModel, type ChaabiModel } from "./model";
import { MotionRoot } from "./motion-root";
import { BitRule, Hasp, HaspFront, Key, LockBody, PunchedHouse, Shackle, SmallKey, SplitRing } from "./ornaments";
import { ChaabiRsvp } from "./rsvp";
import { ChaabiStage, OpenButton } from "./stage";
import "./chaabi.css";

/**
 * Chaabi — the keys to the new home. A brass key slides into an old Indian
 * padlock, turns with two clicks, the shackle springs and the key-tag swings
 * round to show the family's names. Everything after is quiet. See DESIGN.md.
 * Content comes from the site (model.ts); palettes, copy and timing from config.ts.
 */
export function ChaabiHousewarming({ site, preview = false, skipIntro = false }: TemplateProps) {
  const model = toChaabiModel(site);
  const showHero = model.show("hero");
  const rootStyle = { ...paletteVars(model.colours), ...timingVars() } as CSSProperties;

  return (
    <ChaabiStage
      gate={showHero && !skipIntro}
      className={`ck-root ${displayFont.variable} ${textFont.variable}`}
      style={rootStyle}
    >
      <MotionRoot>
        {showHero ? <Hero model={model} /> : null}
        <main className="ck-page">
          {showHero && model.cover ? <Cover src={model.cover} alt={model.displayName} /> : null}
          {model.show("hosts") || model.show("message") ? <Welcome model={model} /> : null}
          {model.show("countdown") && model.countdown ? <CountdownBand model={model} /> : null}
          {model.show("events") && model.events.length > 0 ? <Events events={model.events} /> : null}
          {model.show("story") && model.story.length > 0 ? <Story model={model} /> : null}
          {model.show("gallery") && model.gallery.length > 0 ? <Gallery model={model} /> : null}
          {model.show("rsvp") && model.rsvp.enabled ? <Rsvp model={model} preview={preview} /> : null}
          {model.show("compliments") && model.compliments.names.length > 0 ? <Compliments model={model} /> : null}
          {model.show("contacts") && model.contacts.length > 0 ? <Contacts model={model} /> : null}
        </main>
        <Closing model={model} />
      </MotionRoot>
    </ChaabiStage>
  );
}

/* ------------------------------------------------------------------ hero */

function Hero({ model }: { model: ChaabiModel }) {
  const front = model.tagFront;
  return (
    <header className="ck-hero">
      {model.invocation ? (
        <p className="ck-invocation" lang={model.invocationLang}>
          {model.invocation}
        </p>
      ) : null}

      <div className="ck-stagewrap">
        <div className="ck-scene">
          <Hasp className="ck-lock-svg ck-hasp" />
          <Shackle className="ck-lock-svg ck-shackle" />
          <HaspFront className="ck-lock-svg ck-hasp-front" />
          <div className="ck-hang">
            <div className="ck-jolt">
              <LockBody className="ck-lock-svg ck-body" />
              <div className="ck-rig">
                <div className="ck-turn ck-turn-1">
                  <div className="ck-turn ck-turn-2">
                    <Key className="ck-key" />
                    <span className="ck-key-edge" aria-hidden="true" />
                    <span className="ck-key-edge ck-bow-edge" aria-hidden="true" />
                    <div className="ck-swing">
                      <div className="ck-tag" style={{ "--fs": model.tagFont } as CSSProperties}>
                        <div className="ck-face ck-face-front" aria-hidden="true">
                          <PunchedHouse className="ck-house" />
                          {"day" in front ? (
                            <>
                              <span className="ck-punch ck-front-day">{front.day}</span>
                              <span className="ck-punch ck-front-month">
                                {front.month} {front.year}
                              </span>
                            </>
                          ) : (
                            <span className="ck-punch ck-front-day">{front.initials}</span>
                          )}
                        </div>
                        <div className="ck-face ck-face-back">
                          <span className="ck-glint" aria-hidden="true" />
                          <h1 className="ck-names" data-ck-names tabIndex={-1}>
                            {model.tagLines.map((line, i) =>
                              line === "&" ? (
                                <span key={i} className="ck-names-and">
                                  <span aria-hidden="true">&amp;</span>
                                  <span className="sr-only"> {COPY.and} </span>
                                </span>
                              ) : (
                                <span key={i} className="ck-punch ck-names-line">
                                  {line}
                                </span>
                              ),
                            )}
                          </h1>
                        </div>
                      </div>
                    </div>
                    <SplitRing className="ck-ring" />
                    <span className="ck-key-edge ck-ring-edge" aria-hidden="true" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="ck-words">
          {model.subtitle ? <p className="ck-beat ck-beat-0 ck-subtitle">{model.subtitle}</p> : null}
          {model.dateRange ? <p className="ck-beat ck-beat-1 ck-dateline">{model.dateRange}</p> : null}
          {model.placeLine ? <p className="ck-beat ck-beat-2 ck-placeline">{model.placeLine}</p> : null}
        </div>
        <OpenButton />
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ pieces */

function Heading({ children }: { children: ReactNode }) {
  return (
    <div className="ck-heading">
      <h2 className="ck-display ck-h2">{children}</h2>
      <BitRule className="ck-bitrule" />
    </div>
  );
}

function Cover({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="ck-section ck-cover-wrap">
      <figure className="ck-photo ck-cover">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} decoding="async" />
      </figure>
    </div>
  );
}

function Welcome({ model }: { model: ChaabiModel }) {
  const hosts = model.show("hosts") ? model.family : [];
  const message = model.show("message") ? model.message : undefined;
  if (hosts.length === 0 && !message) return null;
  return (
    <section className="ck-section">
      {message ? <p className="ck-message">{message}</p> : null}
      {hosts.length > 0 ? (
        <div className={message ? "mt-12" : ""}>
          <p className="ck-small text-(--ck-accent)">{COPY.hostsHeading}</p>
          <ul className="mt-4 flex flex-col gap-4">
            {hosts.map((host, i) => (
              <li key={`${host.name}-${i}`}>
                <p className="ck-display text-[1.6rem] leading-[1.15] text-(--ck-ink)">{host.name}</p>
                {host.role ? <p className="text-[1rem] text-(--ck-ink-soft)">{host.role}</p> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

function CountdownBand({ model }: { model: ChaabiModel }) {
  const countdown = model.countdown!;
  return (
    <section className="ck-band">
      <div className="ck-band-inner">
        <Countdown target={countdown.target} label={countdown.label} />
      </div>
    </section>
  );
}

function Events({ events }: { events: KitEvent[] }) {
  return (
    <section className="ck-section">
      <Heading>{COPY.eventsHeading}</Heading>
      <div className="mt-10 flex flex-col gap-7">
        {events.map((event) => (
          <article key={event.id} className="ck-ticket">
            <div className="ck-ticket-stub" aria-label={event.dayLabel}>
              <span className="ck-ticket-hole" aria-hidden="true" />
              <span className="ck-punch ck-ticket-day" aria-hidden="true">
                {event.date.day}
              </span>
              <span className="ck-punch ck-ticket-month" aria-hidden="true">
                {event.date.monthShort}
              </span>
            </div>
            <div className="ck-ticket-body">
              <h3 className="ck-display text-[1.65rem] leading-[1.1]">{event.name}</h3>
              <p className="mt-1.5 text-[1.04rem] font-semibold">{event.dayLabel}</p>
              <p className="text-[1.04rem] text-(--ck-stamp-soft)">{event.timeLabel}</p>
              {event.venueName || event.address ? (
                <div className="mt-3.5">
                  {event.venueName ? <p className="text-[1.04rem] font-semibold leading-snug">{event.venueName}</p> : null}
                  {event.address ? <p className="mt-0.5 text-[1rem] leading-snug text-(--ck-stamp-soft)">{event.address}</p> : null}
                </div>
              ) : null}
              {event.dressCode ? (
                <p className="mt-3 text-[1rem] leading-snug text-(--ck-stamp-soft)">
                  <span className="font-semibold text-(--ck-stamp)">{COPY.dressCode}:</span> {event.dressCode}
                </p>
              ) : null}
              {event.notes ? <p className="mt-2 text-[1rem] leading-snug text-(--ck-stamp-soft)">{event.notes}</p> : null}
              <div className="mt-5 flex flex-wrap gap-2.5">
                {event.directionsUrl ? (
                  <a className="ck-btn ck-btn-stamp" href={event.directionsUrl} target="_blank" rel="noopener noreferrer">
                    {COPY.directions}
                  </a>
                ) : null}
                <a className="ck-btn ck-btn-stamp-quiet" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">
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

function Story({ model }: { model: ChaabiModel }) {
  return (
    <section className="ck-section">
      <Heading>{COPY.storyHeading}</Heading>
      <ol className="ck-story mt-10">
        {model.story.map((moment, i) => (
          <li key={`${moment.title}-${i}`} className="ck-moment">
            {moment.date ? <p className="ck-small text-(--ck-accent)">{moment.date}</p> : null}
            <h3 className="ck-display mt-0.5 text-[1.55rem] leading-[1.15] text-(--ck-ink)">{moment.title}</h3>
            {moment.text ? <p className="mt-2 max-w-[36ch] text-[1.06rem] leading-[1.65] text-(--ck-ink-soft)">{moment.text}</p> : null}
            {moment.photo ? (
              <figure className="ck-photo ck-story-photo mt-5">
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

function Gallery({ model }: { model: ChaabiModel }) {
  const count = model.gallery.length;
  return (
    <section className="ck-section">
      <Heading>{COPY.galleryHeading}</Heading>
      <ul className="ck-gallery mt-10">
        {model.gallery.map((src, i) => {
          // One wide, two side by side; a lone last photo goes wide.
          const wide = i % 3 === 0 || (i === count - 1 && i % 3 === 1);
          return (
            <li key={`${src}-${i}`} className={`ck-photo ${wide ? "ck-wide" : "ck-tall"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={`${model.displayName}, photo ${i + 1} of ${count}`} loading="lazy" decoding="async" />
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Rsvp({ model, preview }: { model: ChaabiModel; preview: boolean }) {
  const open = model.rsvp.open || preview;
  return (
    <section className="ck-section" id="rsvp">
      <Heading>{COPY.rsvpHeading}</Heading>
      {model.rsvp.note ? <p className="mt-6 max-w-[34ch] text-[1.08rem] leading-relaxed text-(--ck-ink-soft)">{model.rsvp.note}</p> : null}
      {model.rsvp.deadlineLabel && open ? (
        <p className="mt-2 text-[1.04rem] font-semibold text-(--ck-accent)">
          {COPY.rsvpDeadlinePrefix} {model.rsvp.deadlineLabel}
        </p>
      ) : null}
      <div className="mt-9 max-w-[26rem]">
        {open ? <ChaabiRsvp slug={model.slug} preview={preview} /> : <p className="text-[1.08rem] text-(--ck-ink-soft)">{COPY.rsvpClosed}</p>}
      </div>
    </section>
  );
}

function Compliments({ model }: { model: ChaabiModel }) {
  const { title, names } = model.compliments;
  return (
    <section className="ck-section">
      <Heading>{title}</Heading>
      <ul className={`mt-8 ${names.length > 3 ? "sm:columns-2 sm:gap-x-10" : ""}`}>
        {names.map((name, i) => (
          <li key={`${name}-${i}`} className="ck-display break-inside-avoid pb-4 text-[1.3rem] leading-snug text-(--ck-ink)">
            {name}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Contacts({ model }: { model: ChaabiModel }) {
  return (
    <section className="ck-section">
      <Heading>{COPY.contactsHeading}</Heading>
      <ul className="mt-8 flex flex-col gap-7">
        {model.contacts.map((contact, i) => (
          <li key={`${contact.phone}-${i}`} className="flex flex-col gap-3">
            <div>
              <p className="ck-display text-[1.4rem] leading-tight text-(--ck-ink)">{contact.name}</p>
              {contact.label ? <p className="text-[1rem] text-(--ck-ink-soft)">{contact.label}</p> : null}
            </div>
            <div className="flex flex-wrap gap-2.5">
              <a className="ck-btn ck-btn-primary" href={contact.tel}>
                {COPY.call}
              </a>
              {contact.whatsapp ? (
                <a className="ck-btn ck-btn-quiet" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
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

function Closing({ model }: { model: ChaabiModel }) {
  return (
    <footer className="ck-closing">
      <SmallKey className="w-24" />
      <p className="ck-display mt-7 text-[clamp(2rem,9vw,2.8rem)] leading-[1.1] text-(--ck-ink)">{COPY.closing}</p>
      <p className="mt-3 text-[1.1rem] text-(--ck-ink-soft)">
        {COPY.closingSignoff}, {model.displayName}
      </p>
      {/* The platform's own site — on a guest's subdomain, "/" would be this invitation. */}
      <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.in"} className="ck-made">
        {COPY.madeWith}
      </a>
    </footer>
  );
}
