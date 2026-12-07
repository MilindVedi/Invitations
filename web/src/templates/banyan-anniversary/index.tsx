import type { CSSProperties, ReactNode } from "react";
import { hashString } from "../kit/random";
import type { TemplateProps } from "../kit/types";
import { COPY, paletteVars, TIMING } from "./config";
import { Countdown } from "./countdown";
import { displayFont, textFont } from "./fonts";
import { Grove, OpenButton } from "./grove";
import { toBanyanModel, type BanyanModel } from "./model";
import { MotionRoot } from "./motion-root";
import { Leaf, RingGlyph, Roots } from "./ornaments";
import { BanyanRsvp } from "./rsvp";
import { Trunk } from "./trunk";
import "./banyan.css";

/**
 * Banyan — an anniversary invitation that shows a marriage as a tree that
 * grew. See DESIGN.md. All content comes from the site (model.ts); palettes,
 * copy and timing from config.ts; the trunk from geometry.ts and trunk.tsx.
 */
export function BanyanAnniversary({ site, preview = false, skipIntro = false }: TemplateProps) {
  const model = toBanyanModel(site);
  const showHero = model.show("hero");
  const style = {
    ...paletteVars(model.colours),
    "--by-grow": `${TIMING.grow}ms`,
    "--by-ring-ms": `${TIMING.ring}ms`,
    "--by-bark-at": `${TIMING.bark}ms`,
    "--by-names-at": `${TIMING.names}ms`,
  } as CSSProperties;

  const sections: ReactNode[] = [];
  if ((model.show("hosts") && model.family.length > 0) || (model.show("message") && model.message)) sections.push(<Hosts key="hosts" model={model} />);
  if (model.show("countdown") && model.countdown) sections.push(<CountdownBand key="countdown" model={model} />);
  if (model.show("events") && model.events.length > 0) sections.push(<Events key="events" model={model} />);
  if (model.show("story") && model.story.length > 0) sections.push(<Story key="story" model={model} />);
  if (model.show("gallery") && model.gallery.length > 0) sections.push(<Gallery key="gallery" model={model} />);
  if (model.show("rsvp") && model.rsvp.enabled) sections.push(<Rsvp key="rsvp" model={model} preview={preview} />);
  if (model.show("compliments") && model.compliments.names.length > 0) sections.push(<Compliments key="compliments" model={model} />);
  if (model.show("contacts") && model.contacts.length > 0) sections.push(<Contacts key="contacts" model={model} />);

  return (
    <Grove gate={showHero && !skipIntro} className={`by-root ${displayFont.variable} ${textFont.variable}`} style={style}>
      <MotionRoot>
        {showHero ? <Hero model={model} /> : null}
        <main className="by-col">
          {showHero && model.cover ? (
            <figure className="by-mount by-cover">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={model.cover} alt={model.displayNames} decoding="async" fetchPriority="high" />
            </figure>
          ) : null}
          {sections.map((section, i) => (
            <div key={i}>
              {i > 0 || (showHero && !model.cover) ? <Roots seed={`${model.slug}-${i}`} /> : null}
              {section}
            </div>
          ))}
          <Closing model={model} />
          <footer className="pb-10 pt-6 text-center">
            {/* The platform's own site — on a guest's subdomain, "/" would be this invitation. */}
            <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.in"} className="by-made">
              {COPY.madeWith}
            </a>
          </footer>
        </main>
      </MotionRoot>
    </Grove>
  );
}

/* ------------------------------------------------------------------ pieces */

function Heading({ children }: { children: ReactNode }) {
  return <h2 className="by-display by-h2">{children}</h2>;
}

function Hero({ model }: { model: BanyanModel }) {
  const [first, second] = model.names;
  const label = model.ringsWords
    ? `The cut face of a tree trunk with ${model.rings} growth rings round the carved initials ${model.initials.join(" and ")}`
    : `The cut face of a tree trunk, its growth rings round the carved initials ${model.initials.join(" and ")}`;

  return (
    <header className="by-hero">
      {model.invocation ? <p className="by-invocation by-after">{model.invocation}</p> : null}

      <div className="by-disc">
        <Trunk rings={model.rings} seed={hashString(model.slug)} wood={model.colours.wood} initials={model.initials} label={label} />
      </div>

      <div className="by-hero-text">
        <h1
          className="by-display by-names by-after"
          data-by-names
          tabIndex={-1}
          style={{ "--len": model.longestWord, "--k": 0 } as CSSProperties}
        >
          {second ? (
            <>
              <span className="by-name">{first}</span>
              <span className="by-amp" aria-hidden="true">
                &amp;
              </span>
              <span className="sr-only"> {COPY.and} </span>
              <span className="by-name">{second}</span>
            </>
          ) : (
            <span className="by-name">{first}</span>
          )}
        </h1>
        {model.subtitle ? (
          <p className="by-display by-subtitle by-after" style={{ "--k": 1 } as CSSProperties}>
            {model.subtitle}
          </p>
        ) : null}
        {model.dateRange || model.placeLine ? (
          <div className="by-hero-meta by-after" style={{ "--k": 2 } as CSSProperties}>
            {model.dateRange ? <p className="by-display text-[1.35rem] leading-snug">{model.dateRange}</p> : null}
            {model.placeLine ? <p className="mt-0.5 text-(--by-ink-soft)">{model.placeLine}</p> : null}
          </div>
        ) : null}
        {model.ringsWords ? (
          <p className="by-rings-line by-after" style={{ "--k": 3 } as CSSProperties}>
            {COPY.ringsLine(model.ringsWords)}
          </p>
        ) : null}
      </div>

      <OpenButton label={COPY.open} />
    </header>
  );
}

function Hosts({ model }: { model: BanyanModel }) {
  const hosts = model.show("hosts") ? model.family : [];
  const message = model.show("message") ? model.message : undefined;
  if (hosts.length === 0 && !message) return null;

  return (
    <section className="by-section by-centre">
      {message ? <p className="by-display by-message">{message}</p> : null}
      {hosts.length > 0 ? (
        <div className={message ? "mt-12" : ""}>
          <p className="by-display text-[1.2rem] italic text-(--by-ink-soft)">{COPY.hostsHeading}</p>
          <ul className="mt-5 flex flex-col items-center gap-5">
            {hosts.map((host, i) => (
              <li key={`${host.name}-${i}`} className="flex flex-col items-center">
                <p className="by-display text-[1.55rem] leading-tight">{host.name}</p>
                {host.role ? <p className="by-small mt-1 text-(--by-leaf)">{host.role}</p> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

function CountdownBand({ model }: { model: BanyanModel }) {
  const countdown = model.countdown!;
  const event = model.events.find((e) => e.startsAt === countdown.target);
  return (
    <section className="by-band">
      <Countdown target={countdown.target} label={countdown.label} dateText={event ? `${event.dayLabel}, ${event.timeLabel.split(" – ")[0]}` : undefined} />
    </section>
  );
}

function Events({ model }: { model: BanyanModel }) {
  return (
    <section className="by-section">
      <Heading>{COPY.eventsHeading}</Heading>
      <div className="mt-9 flex flex-col gap-8">
        {model.events.map((event, i) => (
          <article key={event.id} className="by-sheet by-event">
            <Leaf className="by-event-leaf" style={{ "--tilt": `${i % 2 ? 14 : -18}deg` } as CSSProperties} />
            <span className="by-tape" aria-hidden="true" />
            <p className="by-event-date" aria-label={event.dayLabel}>
              <span className="by-display text-[2.6rem] leading-none">{event.date.day}</span>
              <span className="by-small leading-tight text-(--by-ink-soft)">
                {event.date.month}
                <br />
                {event.date.weekday}
              </span>
            </p>
            <h3 className="by-display mt-4 text-[1.65rem] leading-[1.15]">{event.name}</h3>
            <p className="by-small mt-1 text-(--by-leaf)">{event.timeLabel}</p>
            {event.venueName || event.address ? (
              <div className="mt-4">
                {event.venueName ? <p className="font-medium leading-snug">{event.venueName}</p> : null}
                {event.address ? <p className="mt-0.5 leading-snug text-(--by-ink-soft)">{event.address}</p> : null}
              </div>
            ) : null}
            {event.dressCode ? (
              <p className="mt-3 leading-snug text-(--by-ink-soft)">
                <span className="text-(--by-ink)">{COPY.dressCode}:</span> {event.dressCode}
              </p>
            ) : null}
            {event.notes ? <p className="by-display mt-3 italic leading-snug text-(--by-ink-soft)">{event.notes}</p> : null}
            <div className="mt-6 flex flex-wrap gap-3">
              {event.directionsUrl ? (
                <a className="by-btn" href={event.directionsUrl} target="_blank" rel="noopener noreferrer">
                  {COPY.directions}
                </a>
              ) : null}
              <a className="by-btn" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">
                {COPY.calendar}
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Story({ model }: { model: BanyanModel }) {
  return (
    <section className="by-section">
      <Heading>{COPY.storyHeading}</Heading>
      <ol className="by-story mt-9">
        {model.story.map((moment, i) => (
          <li key={`${moment.title}-${i}`} className="by-moment">
            <RingGlyph count={i + 1} seed={`${model.slug}-story-${i}`} />
            <div className="min-w-0">
              {moment.date ? <p className="by-small text-(--by-leaf)">{moment.date}</p> : null}
              <h3 className="by-display mt-0.5 text-[1.5rem] leading-[1.15]">{moment.title}</h3>
              {moment.text ? <p className="mt-1.5 max-w-[36ch] text-(--by-ink-soft)">{moment.text}</p> : null}
              {moment.photo ? (
                <figure className="by-mount by-story-photo mt-4">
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

function Gallery({ model }: { model: BanyanModel }) {
  const count = model.gallery.length;
  return (
    <section className="by-section">
      <Heading>{COPY.galleryHeading}</Heading>
      <ul className={`by-gallery mt-9 ${count % 2 === 0 ? "by-gallery-even" : ""}`}>
        {model.gallery.map((src, i) => (
          <li key={`${src}-${i}`} className="by-mount">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`Photo ${i + 1} of ${count}, ${model.displayNames}`} loading="lazy" decoding="async" />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Rsvp({ model, preview }: { model: BanyanModel; preview: boolean }) {
  const open = model.rsvp.open || preview;
  return (
    <section className="by-section" id="rsvp">
      <Heading>{COPY.rsvpHeading}</Heading>
      {model.rsvp.note ? <p className="mt-4 max-w-[36ch] text-(--by-ink-soft)">{model.rsvp.note}</p> : null}
      {model.rsvp.deadlineLabel && open ? (
        <p className="by-small mt-2 text-(--by-leaf)">
          {COPY.rsvpDeadlinePrefix} {model.rsvp.deadlineLabel}
        </p>
      ) : null}
      <div className="by-sheet mt-8">
        {open ? <BanyanRsvp slug={model.slug} preview={preview} /> : <p className="by-display text-[1.2rem] italic text-(--by-ink-soft)">{COPY.rsvpClosed}</p>}
      </div>
    </section>
  );
}

function Compliments({ model }: { model: BanyanModel }) {
  const { title, names } = model.compliments;
  return (
    <section className="by-section by-centre">
      <p className="by-display text-[1.2rem] italic text-(--by-ink-soft)">{title}</p>
      <ul className="mt-5 flex flex-col items-center gap-3">
        {names.map((name, i) => (
          <li key={`${name}-${i}`} className="by-display text-[1.3rem] leading-snug">
            {name}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Contacts({ model }: { model: BanyanModel }) {
  return (
    <section className="by-section">
      <Heading>{COPY.contactsHeading}</Heading>
      <ul className="mt-8 flex flex-col gap-7">
        {model.contacts.map((contact) => (
          <li key={`${contact.name}-${contact.phone}`} className="flex flex-col gap-3">
            <div>
              <p className="by-display text-[1.35rem] leading-tight">{contact.name}</p>
              {contact.label ? <p className="by-small mt-0.5 text-(--by-ink-soft)">{contact.label}</p> : null}
            </div>
            <div className="flex flex-wrap gap-3">
              <a className="by-btn" href={contact.tel}>
                {COPY.call}
              </a>
              {contact.whatsapp ? (
                <a className="by-btn" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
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

function Closing({ model }: { model: BanyanModel }) {
  return (
    <section className="by-section by-centre by-closing">
      <Roots seed={`${model.slug}-closing`} />
      <div className="by-closing-leaves" aria-hidden="true">
        <Leaf style={{ "--tilt": "-28deg" } as CSSProperties} />
        <Leaf style={{ "--tilt": "22deg" } as CSSProperties} />
      </div>
      <p className="by-display mt-6 text-[clamp(1.7rem,7vw,2.2rem)] leading-tight">{COPY.closing}</p>
      <p className="mt-4 text-(--by-ink-soft)">
        {COPY.closingSignoff}, {model.show("hosts") && model.family[0] ? model.family[0].name : model.displayNames}
      </p>
    </section>
  );
}
