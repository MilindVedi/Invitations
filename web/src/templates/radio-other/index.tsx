import type { CSSProperties, ReactNode } from "react";
import type { KitEvent } from "../kit/model";
import type { TemplateProps } from "../kit/types";
import { COPY, DIAL, paletteFor, paletteVars } from "./config";
import { Countdown } from "./countdown";
import { displayFont, textFont } from "./fonts";
import { toRadioModel, type RadioModel } from "./model";
import { MotionRoot } from "./motion-root";
import { Radio } from "./radio";
import { RadioRsvp } from "./rsvp";
import "./radio.css";

/**
 * Akashvani — any gathering, announced on the family's old valve radio. See
 * DESIGN.md: the guest switches the set on, the needle finds the station and
 * an important announcement comes through; then a quiet page like a printed
 * programme. All content comes from the site (model.ts); palettes, copy and
 * timing from config.ts.
 */
export function RadioOther({ site, preview = false, skipIntro = false }: TemplateProps) {
  const model = toRadioModel(site);
  const palette = paletteFor(model.palette);
  const page = <Page model={model} preview={preview} />;

  return (
    <div className={`rd-root ${displayFont.variable} ${textFont.variable}`} style={paletteVars(palette) as CSSProperties}>
      <MotionRoot>
        {model.show("hero") ? (
          <Radio
            lines={heroLines(model)}
            station={model.station}
            rest={model.rest}
            dialTop={model.dialTop}
            dialBottom={model.dialBottom}
            scale={DIAL.scale}
            initials={model.initials}
            skipIntro={skipIntro}
            rememberKey={preview ? null : `welcomeme.opened.${model.slug}`}
          >
            {page}
          </Radio>
        ) : (
          <div className="rd-stage" data-stage="on" data-tuned="">
            <div className="rd-page">{page}</div>
          </div>
        )}
      </MotionRoot>
    </div>
  );
}

/* ------------------------------------------------------------------ hero */

function heroLines(model: RadioModel): ReactNode[] {
  const first = model.events[0];
  const lines: ReactNode[] = [
    <div key="kicker" className="flex flex-col gap-2">
      {model.invocation ? (
        <p className="rd-invocation" lang={model.invocationLang}>
          {model.invocation}
        </p>
      ) : null}
      <p className="rd-display rd-kicker">{COPY.kicker}</p>
    </div>,
    <p key="invite" className="rd-invite">
      {model.inviteLine}
    </p>,
    <div key="title">
      <h1 className={`rd-display rd-title rd-title-${model.titleSize}`}>{model.title}</h1>
      {model.subtitle ? <p className="rd-subtitle">{model.subtitle}</p> : null}
    </div>,
  ];
  if (first) {
    const place = first.venueName ?? first.address;
    lines.push(
      <div key="when" className="rd-when">
        <p className="rd-display text-[clamp(1.3rem,5.4vw,1.6rem)] leading-snug text-(--rd-text)">{first.dayLabel}</p>
        <p className="text-[1.06rem] text-(--rd-text-soft)">
          {first.timeLabel.split(" – ")[0]}
          {place ? <span className="block">{place}</span> : null}
        </p>
      </div>,
    );
  }
  return lines;
}

/* ------------------------------------------------------------------ page */

function Page({ model, preview }: { model: RadioModel; preview: boolean }) {
  return (
    <main className="rd-main">
      <Welcome model={model} />
      {model.show("countdown") && model.countdown ? <CountdownBlock model={model} /> : null}
      {model.show("events") && model.events.length > 0 ? <Events events={model.events} /> : null}
      {model.show("story") && model.story.length > 0 ? <Story model={model} /> : null}
      {model.show("gallery") && model.gallery.length > 0 ? <Gallery model={model} /> : null}
      {model.show("rsvp") && model.rsvp.enabled ? <Rsvp model={model} preview={preview} /> : null}
      {model.show("compliments") && model.compliments.names.length > 0 ? <Compliments model={model} /> : null}
      {model.show("contacts") && model.contacts.length > 0 ? <Contacts model={model} /> : null}
      <Closing model={model} />
      <footer className="rd-col pb-10 pt-2">
        {/* The platform's own site — on a guest's subdomain, "/" would be this invitation. */}
        <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.in"} className="rd-made">
          {COPY.madeWith}
        </a>
      </footer>
    </main>
  );
}

/** A short stretch of dial scale under each heading — the radio's one ornament, used as a rule. */
function Scale() {
  return (
    <svg className="rd-scale" viewBox="0 0 120 12" aria-hidden="true" focusable="false">
      <line x1="0" x2="120" y1="11" y2="11" />
      {Array.from({ length: 13 }, (_, i) => (
        <line key={i} x1={i * 10 || 0.6} x2={i * 10 || 0.6} y1={i % 4 === 0 ? 2 : 6} y2="11" />
      ))}
    </svg>
  );
}

function Section({ id, title, children, className = "" }: { id: string; title: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rd-section ${className}`} aria-labelledby={id}>
      <div className="rd-col">
        <h2 id={id} className="rd-display rd-h2">
          {title}
        </h2>
        <Scale />
        {children}
      </div>
    </section>
  );
}

/** Cover photo, the hosts' note and the hosts. */
function Welcome({ model }: { model: RadioModel }) {
  const message = model.show("message") ? model.message : undefined;
  const hosts = model.show("hosts") ? model.hosts : [];
  const cover = model.show("hero") ? model.cover : undefined;
  if (!message && hosts.length === 0 && !cover) return null;

  return (
    <section className="rd-section rd-welcome" aria-label={model.title}>
      <div className={`rd-col ${cover ? "rd-welcome-grid" : ""}`}>
        {cover ? (
          <figure className="rd-photo rd-cover">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cover} alt={model.title} loading="lazy" decoding="async" />
          </figure>
        ) : null}
        <div className="flex flex-col">
          {message ? <p className="rd-message">{message}</p> : null}
          {hosts.length > 0 ? (
            <div className={message ? "mt-8" : ""}>
              <p className="text-[1rem] text-(--rd-accent)">{message ? COPY.messageSignoff : COPY.hostsHeading}</p>
              <ul className="mt-3 flex flex-col gap-3">
                {hosts.map((host, i) => (
                  <li key={`${host.name}-${i}`} className="flex items-center gap-3.5">
                    {host.photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={host.photo} alt={host.name} loading="lazy" decoding="async" className="rd-host-photo" />
                    ) : null}
                    <div className="min-w-0">
                      <p className="rd-display text-[1.4rem] leading-tight text-(--rd-text)">{host.name}</p>
                      {host.role ? <p className="text-[0.98rem] text-(--rd-text-soft)">{host.role}</p> : null}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function CountdownBlock({ model }: { model: RadioModel }) {
  const countdown = model.countdown!;
  const event = model.events.find((e) => e.startsAt === countdown.target);
  return (
    <section className="rd-section rd-band" aria-label={`${COPY.countdownUntil} ${countdown.label}`}>
      <div className="rd-col">
        <Countdown target={countdown.target} label={countdown.label} dateText={event ? `${event.dayLabel}, ${event.timeLabel.split(" – ")[0]}` : undefined} />
      </div>
    </section>
  );
}

function Events({ events }: { events: KitEvent[] }) {
  return (
    <Section id="rd-events" title={COPY.eventsHeading}>
      <ol className="rd-programme mt-9">
        {events.map((event, i) => {
          const sameDay = i > 0 && events[i - 1].dayLabel === event.dayLabel;
          const [from, to] = event.timeLabel.split(" – ");
          return (
            <li key={event.id} className="rd-slot">
              {!sameDay ? <p className="rd-slot-day">{event.dayLabel}</p> : null}
              <div className="rd-slot-row">
                <p className="rd-display rd-slot-time">
                  {from}
                  {to ? (
                    <span className="block text-[0.95rem] text-(--rd-text-soft)">
                      {COPY.timeTo} {to}
                    </span>
                  ) : null}
                </p>
                <div className="min-w-0">
                  <h3 className="rd-display text-[1.5rem] leading-tight text-(--rd-text)">{event.name}</h3>
                  {event.venueName || event.address ? (
                    <p className="mt-2 text-[1.04rem] leading-snug text-(--rd-text)">
                      {event.venueName}
                      {event.address ? <span className="block text-(--rd-text-soft)">{event.address}</span> : null}
                    </p>
                  ) : null}
                  {event.dressCode ? (
                    <p className="mt-2.5 text-[1rem] text-(--rd-text)">
                      <span className="text-(--rd-text-soft)">{COPY.dressLabel}: </span>
                      {event.dressCode}
                    </p>
                  ) : null}
                  {event.notes ? <p className="mt-2 max-w-[36ch] text-[1rem] leading-relaxed text-(--rd-text-soft)">{event.notes}</p> : null}
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    {event.directionsUrl ? (
                      <a className="rd-btn" href={event.directionsUrl} target="_blank" rel="noopener noreferrer">
                        {COPY.directions}
                      </a>
                    ) : null}
                    <a className="rd-btn" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">
                      {COPY.calendar}
                    </a>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}

function Story({ model }: { model: RadioModel }) {
  return (
    <Section id="rd-story" title={COPY.storyHeading}>
      <ol className="mt-9 flex flex-col gap-11">
        {model.story.map((moment, i) => (
          <li key={`${moment.title}-${i}`} className="rd-moment">
            {moment.photo ? (
              <figure className="rd-photo aspect-[4/3]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={moment.photo} alt={moment.title} loading="lazy" decoding="async" />
              </figure>
            ) : null}
            <div>
              {moment.date ? <p className="text-[1rem] text-(--rd-accent)">{moment.date}</p> : null}
              <h3 className="rd-display text-[1.5rem] leading-tight text-(--rd-text)">{moment.title}</h3>
              {moment.text ? <p className="mt-2 max-w-[36ch] text-[1.04rem] leading-relaxed text-(--rd-text-soft)">{moment.text}</p> : null}
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

function Gallery({ model }: { model: RadioModel }) {
  const count = model.gallery.length;
  return (
    <Section id="rd-gallery" title={COPY.galleryHeading}>
      <ul className={`rd-gallery mt-9 ${count === 1 ? "rd-gallery-one" : ""}`}>
        {model.gallery.map((src, i) => (
          <li key={`${src}-${i}`} className="rd-photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`${model.title}, photograph ${i + 1} of ${count}`} loading="lazy" decoding="async" />
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Rsvp({ model, preview }: { model: RadioModel; preview: boolean }) {
  const open = model.rsvp.open;
  return (
    <Section id="rd-rsvp" title={COPY.rsvpHeading}>
      <div id="rsvp" />
      {model.rsvp.note ? <p className="mt-6 max-w-[34ch] text-[1.06rem] leading-relaxed text-(--rd-text-soft)">{model.rsvp.note}</p> : null}
      {model.rsvp.deadlineLabel && open ? (
        <p className="mt-2 text-[1.02rem] text-(--rd-accent)">
          {COPY.rsvpDeadline} {model.rsvp.deadlineLabel}
        </p>
      ) : null}
      <div className="mt-8 max-w-[26rem]">
        {open ? <RadioRsvp slug={model.slug} preview={preview} /> : <p className="text-[1.06rem] text-(--rd-text-soft)">{COPY.rsvpClosed}</p>}
      </div>
    </Section>
  );
}

function Compliments({ model }: { model: RadioModel }) {
  const names = model.compliments.names;
  return (
    <Section id="rd-compliments" title={model.compliments.title}>
      <ul className={`mt-8 ${names.length > 4 ? "sm:columns-2 sm:gap-x-10" : ""}`}>
        {names.map((name, i) => (
          <li key={`${name}-${i}`} className="rd-display break-inside-avoid pb-4 text-[1.25rem] leading-snug text-pretty text-(--rd-text)">
            {name}
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Contacts({ model }: { model: RadioModel }) {
  return (
    <Section id="rd-contacts" title={COPY.contactsHeading}>
      <ul className="mt-8 flex flex-col gap-7">
        {model.contacts.map((contact) => (
          <li key={`${contact.name}-${contact.phone}`} className="flex flex-col gap-2.5">
            <div>
              <p className="rd-display text-[1.35rem] leading-tight text-(--rd-text)">{contact.name}</p>
              {contact.label ? <p className="text-[0.98rem] text-(--rd-text-soft)">{contact.label}</p> : null}
            </div>
            <div className="flex flex-wrap gap-2.5">
              <a className="rd-btn" href={contact.tel}>
                {COPY.call}
              </a>
              {contact.whatsapp ? (
                <a className="rd-btn" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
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

function Closing({ model }: { model: RadioModel }) {
  return (
    <section className="rd-section rd-closing">
      <div className="rd-col">
        <span className="rd-pilot" aria-hidden="true" />
        <p className="rd-display mt-5 text-[clamp(2.4rem,11vw,3.4rem)] leading-none text-(--rd-text)">{COPY.closing}</p>
        <p className="mt-3 text-[1.1rem] text-(--rd-text-soft)">{COPY.closingLine}</p>
        {model.hostNames ? <p className="mt-1 text-[1.1rem] text-(--rd-text)">{model.hostNames}</p> : null}
      </div>
    </section>
  );
}
