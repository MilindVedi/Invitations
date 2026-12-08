import type { CSSProperties, ReactNode } from "react";
import { hashString, seeded } from "../kit/random";
import type { TemplateProps } from "../kit/types";
import { DistantKite, Kite, SpoolRule } from "./art";
import { COPY, paletteVars } from "./config";
import { Countdown } from "./countdown";
import { displayFont, textFont } from "./fonts";
import { langOf, toPatangModel, type PatangModel } from "./model";
import { MotionRoot } from "./motion-root";
import { PatangRsvp } from "./rsvp";
import { KiteHero } from "./sky";
import "./patang.css";

/**
 * Patang — a rooftop kite afternoon for any get-together. See DESIGN.md: a
 * tissue-paper kite lifts off the parapet and settles high in the sky; the
 * rest of the page is quiet sky with a charkhi between sections. All content
 * comes from the site (model.ts); palettes, copy and the flight from config.ts.
 */
export function PatangOther({ site, preview = false, skipIntro = false }: TemplateProps) {
  const model = toPatangModel(site);
  const showHero = model.show("hero");

  return (
    <div className={`pt-root ${displayFont.variable} ${textFont.variable}`} style={paletteVars(model.colours) as CSSProperties}>
      <MotionRoot>
        {showHero ? (
          <KiteHero
            gate={!skipIntro}
            kite={<Kite letters={model.kiteLetters} className="block h-full w-full" />}
            distant={<Distant seed={model.slug + model.title} />}
            openText={COPY.open}
            openLabel={COPY.openLabel}
          >
            <HeroText model={model} />
          </KiteHero>
        ) : null}

        <main className="pt-main">
          <Welcome model={model} />
          {model.show("countdown") && model.countdown ? <CountdownBlock model={model} /> : null}
          {model.show("events") && model.events.length > 0 ? <Events model={model} /> : null}
          {model.show("story") && model.story.length > 0 ? <Story model={model} /> : null}
          {model.show("gallery") && model.gallery.length > 0 ? <Gallery model={model} /> : null}
          {model.show("rsvp") && model.rsvp.enabled ? <Rsvp model={model} preview={preview} /> : null}
          {model.show("compliments") && model.compliments.names.length > 0 ? <Compliments model={model} /> : null}
          {model.show("contacts") && model.contacts.length > 0 ? <Contacts model={model} /> : null}
          <Closing model={model} />
          <footer className="pt-col pb-10 pt-2">
            {/* The platform's own site — on a guest's subdomain, "/" would be this invitation. */}
            <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.in"} className="pt-made">
              {COPY.madeWith}
            </a>
          </footer>
        </main>
      </MotionRoot>
    </div>
  );
}

/* ------------------------------------------------------------------ hero */

/** Three kites over other terraces, nudged per site so no two skies are identical. */
function Distant({ seed }: { seed: string }) {
  const rand = seeded(hashString(seed));
  const spots = [
    { left: 9, top: 9, size: 1.5, cap: false },
    { left: 30, top: 22, size: 0.95, cap: true },
    { left: 90, top: 5, size: 1.1, cap: true },
  ];
  return (
    <>
      {spots.map((spot, i) => (
        <DistantKite
          key={i}
          cap={spot.cap}
          className="pt-far-kite"
          style={
            {
              left: `${(spot.left + (rand() - 0.5) * 6).toFixed(1)}%`,
              top: `${(spot.top + (rand() - 0.5) * 4).toFixed(1)}%`,
              "--s": spot.size,
              "--r": `${((rand() - 0.5) * 24).toFixed(1)}deg`,
            } as CSSProperties
          }
        />
      ))}
    </>
  );
}

function HeroText({ model }: { model: PatangModel }) {
  const first = model.events[0];
  return (
    <div className="pt-hero-text">
      {model.invocation ? (
        <p className="pt-display pt-invocation" lang={langOf(model.invocation)}>
          {model.invocation}
        </p>
      ) : null}
      <p className="pt-kicker" lang={langOf(model.inviteLine)}>
        {model.inviteLine}
      </p>
      <h1
        className={`pt-display pt-title pt-title-${model.titleSize}`}
        data-pt-title
        tabIndex={-1}
        lang={langOf(model.title)}
        style={{ "--len": model.longestWord } as CSSProperties}
      >
        {model.title}
      </h1>
      {model.subtitle ? (
        <p className="pt-subtitle" lang={langOf(model.subtitle)}>
          {model.subtitle}
        </p>
      ) : null}
      {first ? (
        <div className="pt-hero-meta">
          <p className="pt-display pt-hero-date">{first.dayLabel}</p>
          <p className="text-(--pt-ink-soft)">
            {first.timeLabel.split(" – ")[0]}
            {first.venueName || first.address ? <span className="block text-(--pt-ink)">{first.venueName ?? first.address}</span> : null}
          </p>
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ page */

function Section({ children, labelledBy, label, id }: { children: ReactNode; labelledBy?: string; label?: string; id?: string }) {
  return (
    <section className="pt-section" aria-labelledby={labelledBy} aria-label={label} id={id}>
      <div className="pt-col">
        <SpoolRule className="pt-rule" />
        {children}
      </div>
    </section>
  );
}

function Heading({ id, children, lang }: { id: string; children: ReactNode; lang?: string }) {
  return (
    <h2 id={id} className="pt-display pt-h2" lang={lang}>
      {children}
    </h2>
  );
}

/** Cover photo, the hosts' note and the hosts. */
function Welcome({ model }: { model: PatangModel }) {
  const message = model.show("message") ? model.message : undefined;
  const hosts = model.show("hosts") ? model.hosts : [];
  const cover = model.show("hero") ? model.cover : undefined;
  const noHero = !model.show("hero");
  if (!message && hosts.length === 0 && !cover && !noHero) return null;

  return (
    <Section label={model.title}>
      {noHero ? (
        <h1 className="pt-display pt-title pt-title-md mb-8" lang={langOf(model.title)} style={{ "--len": model.longestWord } as CSSProperties}>
          {model.title}
        </h1>
      ) : null}
      {cover ? (
        <figure className="pt-photo pt-cover">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cover} alt={model.title} loading="lazy" decoding="async" />
        </figure>
      ) : null}
      {message ? (
        <p className={`pt-message ${cover ? "mt-9" : ""}`} lang={langOf(message)}>
          {message}
        </p>
      ) : null}
      {hosts.length > 0 ? (
        <div className={message || cover ? "mt-8" : ""}>
          <p className="text-[1.02rem] text-(--pt-ink-soft)">{message ? COPY.messageSignoff : COPY.hostsHeading}</p>
          <ul className="mt-3 flex flex-col gap-3.5">
            {hosts.map((host, i) => (
              <li key={`${host.name}-${i}`} className="flex items-center gap-3.5">
                {host.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={host.photo} alt={host.name} loading="lazy" decoding="async" className="pt-host-photo" />
                ) : null}
                <div>
                  <p className="pt-display text-[1.45rem] leading-tight" lang={langOf(host.name)}>
                    {host.name}
                  </p>
                  {host.role ? <p className="text-[0.98rem] text-(--pt-ink-soft)">{host.role}</p> : null}
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </Section>
  );
}

function CountdownBlock({ model }: { model: PatangModel }) {
  const countdown = model.countdown!;
  const event = model.events.find((e) => e.startsAt === countdown.target);
  return (
    <Section label={`${COPY.countdownUntil} ${countdown.label}`}>
      <Countdown target={countdown.target} label={countdown.label} dateText={event ? `${event.dayLabel}, ${event.timeLabel.split(" – ")[0]}` : undefined} />
    </Section>
  );
}

function Events({ model }: { model: PatangModel }) {
  const events = model.events;
  return (
    <Section labelledBy="pt-events">
      <Heading id="pt-events">{COPY.eventsHeading}</Heading>
      <ol className="mt-9 flex flex-col gap-11">
        {events.map((event, i) => {
          const sameDay = i > 0 && events[i - 1].dayLabel === event.dayLabel;
          const [from, to] = event.timeLabel.split(" – ");
          return (
            <li key={event.id} className="pt-event">
              <span className="pt-event-mark" aria-hidden="true" />
              {!sameDay ? <p className="text-[1rem] text-(--pt-ink-soft)">{event.dayLabel}</p> : null}
              <h3 className="pt-display pt-event-name" lang={langOf(event.name)}>
                {event.name}
              </h3>
              <p className="mt-0.5 text-[1.08rem] text-(--pt-accent)">
                {from}
                {to ? ` ${COPY.timeTo} ${to}` : ""}
              </p>
              {event.venueName || event.address ? (
                <p className="mt-3 text-[1.06rem] leading-snug">
                  {event.venueName}
                  {event.address ? <span className="block text-(--pt-ink-soft)">{event.address}</span> : null}
                </p>
              ) : null}
              {event.dressCode ? (
                <p className="mt-3 leading-snug">
                  <span className="text-(--pt-ink-soft)">{COPY.dressLabel}: </span>
                  {event.dressCode}
                </p>
              ) : null}
              {event.notes ? <p className="mt-2 max-w-[36ch] leading-relaxed text-(--pt-ink-soft)">{event.notes}</p> : null}
              <div className="mt-4 flex flex-wrap gap-2.5">
                {event.directionsUrl ? (
                  <a className="pt-btn" href={event.directionsUrl} target="_blank" rel="noopener noreferrer">
                    {COPY.directions}
                  </a>
                ) : null}
                <a className="pt-btn" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">
                  {COPY.calendar}
                </a>
              </div>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}

function Story({ model }: { model: PatangModel }) {
  return (
    <Section labelledBy="pt-story">
      <Heading id="pt-story">{COPY.storyHeading}</Heading>
      <ol className="mt-9 flex flex-col gap-11">
        {model.story.map((moment, i) => (
          <li key={`${moment.title}-${i}`} className="flex flex-col gap-4">
            {moment.photo ? (
              <figure className="pt-photo aspect-[4/3]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={moment.photo} alt={moment.title} loading="lazy" decoding="async" />
              </figure>
            ) : null}
            <div>
              {moment.date ? <p className="text-[1.02rem] text-(--pt-accent)">{moment.date}</p> : null}
              <h3 className="pt-display text-[1.55rem] leading-tight" lang={langOf(moment.title)}>
                {moment.title}
              </h3>
              {moment.text ? <p className="mt-1.5 max-w-[36ch] leading-relaxed text-(--pt-ink-soft)">{moment.text}</p> : null}
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

function Gallery({ model }: { model: PatangModel }) {
  const count = model.gallery.length;
  return (
    <Section labelledBy="pt-gallery">
      <Heading id="pt-gallery">{COPY.galleryHeading}</Heading>
      <ul className={`pt-gallery mt-8 ${count === 1 ? "pt-gallery-one" : ""}`}>
        {model.gallery.map((src, i) => (
          <li key={`${src}-${i}`} className="pt-photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`${model.title}, photo ${i + 1} of ${count}`} loading="lazy" decoding="async" />
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Rsvp({ model, preview }: { model: PatangModel; preview: boolean }) {
  const open = model.rsvp.open || preview;
  return (
    <Section labelledBy="pt-rsvp" id="rsvp">
      <Heading id="pt-rsvp">{COPY.rsvpHeading}</Heading>
      {model.rsvp.note ? <p className="mt-4 max-w-[36ch] text-[1.08rem] leading-relaxed text-(--pt-ink-soft)">{model.rsvp.note}</p> : null}
      {model.rsvp.deadlineLabel && open ? (
        <p className="mt-2 text-(--pt-accent)">
          {COPY.rsvpDeadline} {model.rsvp.deadlineLabel}
        </p>
      ) : null}
      <div className="mt-8 max-w-[26rem]">
        {open ? <PatangRsvp slug={model.slug} preview={preview} /> : <p className="text-[1.08rem] text-(--pt-ink-soft)">{COPY.rsvpClosed}</p>}
      </div>
    </Section>
  );
}

function Compliments({ model }: { model: PatangModel }) {
  const { title, names } = model.compliments;
  return (
    <Section labelledBy="pt-compliments">
      <Heading id="pt-compliments" lang={langOf(title)}>
        {title}
      </Heading>
      <ul className={`mt-7 ${names.length > 4 ? "sm:columns-2 sm:gap-x-10" : ""}`}>
        {names.map((name, i) => (
          <li key={`${name}-${i}`} className="pt-display break-inside-avoid pb-3.5 text-[1.3rem] leading-snug font-medium" lang={langOf(name)}>
            {name}
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Contacts({ model }: { model: PatangModel }) {
  return (
    <Section labelledBy="pt-contacts">
      <Heading id="pt-contacts">{COPY.contactsHeading}</Heading>
      <ul className="mt-8 flex flex-col gap-7">
        {model.contacts.map((contact, i) => (
          <li key={`${contact.phone}-${i}`} className="flex flex-col gap-2.5">
            <div>
              <p className="pt-display text-[1.4rem] leading-tight" lang={langOf(contact.name)}>
                {contact.name}
              </p>
              {contact.label ? <p className="text-[0.98rem] text-(--pt-ink-soft)">{contact.label}</p> : null}
            </div>
            <div className="flex flex-wrap gap-2.5">
              <a className="pt-btn" href={contact.tel}>
                {COPY.call}
              </a>
              {contact.whatsapp ? (
                <a className="pt-btn" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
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

/** A small kite still flying at the end of the page, its string running off the bottom. */
function Closing({ model }: { model: PatangModel }) {
  return (
    <section className="pt-section pt-closing">
      <div className="pt-col">
        <div className="pt-closing-kite" aria-hidden="true">
          <Kite className="block h-full w-full" />
        </div>
        <p className="pt-display mt-6 max-w-[16ch] text-[clamp(2rem,8.5vw,3rem)] leading-[1.05] font-bold">{COPY.closing}</p>
        {model.hostNames ? (
          <p className="mt-3 text-[1.1rem] text-(--pt-ink-soft)" lang={langOf(model.hostNames)}>
            {model.hostNames}
          </p>
        ) : null}
      </div>
    </section>
  );
}
