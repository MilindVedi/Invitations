import type { CSSProperties, ReactNode } from "react";
import type { TemplateProps } from "../kit/types";
import { COPY, paletteVars } from "./config";
import { Countdown } from "./countdown";
import { displayFont, textFont } from "./fonts";
import { toMilestoneModel, type MilestoneModel } from "./model";
import { MotionRoot } from "./motion-root";
import { Overture } from "./odometer";
import { MilestoneRsvp } from "./rsvp";
import "./milestone.css";

/**
 * Milestone — for a parent's or grandparent's big birthday. A brass
 * year-counter rolls from the year they were born to this one, then the age
 * settles large above their name; the rest of the page is a quiet printed card
 * and a family album. See DESIGN.md. Content comes from the site (model.ts);
 * palettes, copy and timing from config.ts; the counter from odometer.tsx.
 */
export function MilestoneBirthday({ site, preview = false, skipIntro = false }: TemplateProps) {
  const model = toMilestoneModel(site);
  const showHero = model.show("hero");

  return (
    <div className={`ms-root ${displayFont.variable} ${textFont.variable}`} style={paletteVars(model.colours) as CSSProperties}>
      <MotionRoot>
        <div className="ms-col">
          {showHero ? <Hero model={model} intro={!skipIntro} /> : null}
          {showHero && model.cover ? (
            <figure className="ms-print ms-cover" style={{ "--tilt": "-0.8deg" } as CSSProperties}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={model.cover} alt={model.displayNames} decoding="async" fetchPriority="high" />
              <Corners />
            </figure>
          ) : null}
          {model.show("hosts") || model.show("message") ? <Hosts model={model} /> : null}
        </div>
        {model.show("countdown") && model.countdown ? <CountdownBand model={model} /> : null}
        <div className="ms-col">
          {model.show("events") && model.events.length > 0 ? <Events model={model} /> : null}
          {model.show("story") && model.moments.length > 0 ? <Story model={model} /> : null}
        </div>
        {model.show("gallery") && model.prints.length > 0 ? <Album model={model} /> : null}
        <div className="ms-col">
          {model.show("rsvp") && model.rsvp.enabled ? <Rsvp model={model} preview={preview} /> : null}
          {model.show("compliments") && model.compliments.names.length > 0 ? <Compliments model={model} /> : null}
          {model.show("contacts") && model.contacts.length > 0 ? <Contacts model={model} /> : null}
          <Closing model={model} />
          <footer className="pb-10 pt-2 text-center">
            {/* The platform's own site — on a guest's subdomain, "/" would be this invitation. */}
            <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.in"} className="ms-made">
              {COPY.madeWith}
            </a>
          </footer>
        </div>
      </MotionRoot>
    </div>
  );
}

/* ------------------------------------------------------------------ pieces */

const step = (k: number) => ({ "--k": k }) as CSSProperties;

function Heading({ children }: { children: ReactNode }) {
  return <h2 className="ms-display ms-h2">{children}</h2>;
}

/** Black paper photo corners, as in an album. */
function Corners() {
  return (
    <span className="ms-corners" aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}

function Hero({ model, intro }: { model: MilestoneModel; intro: boolean }) {
  const { counter, age } = model;
  const label = counter.mode === "roll" ? `${counter.from} to ${counter.to}` : String(counter.to);
  const nameStyle = { ...step(age ? 2 : 1), "--len": model.longestWord } as CSSProperties;
  const [first, second] = model.names;

  return (
    <Overture
      plan={counter}
      intro={intro}
      label={label}
      className={`ms-hero ${age ? "" : "ms-hero-noage"}`}
      top={
        model.invocation ? (
          <p className="ms-invocation" lang={model.invocationLang}>
            {model.invocation}
          </p>
        ) : null
      }
    >
      {counter.mode === "roll" ? (
        <p className="ms-after ms-span" style={step(0)} aria-hidden="true">
          <span>{counter.from}</span>
          <i className="ms-span-rule" />
          <span>{counter.to}</span>
        </p>
      ) : null}

      <h1 className="ms-title">
        <span className="sr-only">{model.title}</span>
        {age ? (
          <span className="ms-after ms-age" style={step(1)} aria-hidden="true">
            {age}
          </span>
        ) : null}
        <span className="ms-after ms-names" style={nameStyle} aria-hidden="true">
          {second ? (
            <>
              <span className="ms-name">{first}</span>
              <span className="ms-amp">&amp;</span>
              <span className="ms-name">{second}</span>
            </>
          ) : (
            <span className="ms-name">{first}</span>
          )}
        </span>
      </h1>

      {model.subtitle ? (
        <p className="ms-after ms-subtitle" style={step(3)}>
          {model.subtitle}
        </p>
      ) : null}
      {model.dateRange || model.placeLine ? (
        <div className="ms-after ms-hero-meta" style={step(4)}>
          {model.dateRange ? <p className="ms-display ms-hero-date">{model.dateRange}</p> : null}
          {model.placeLine ? <p className="text-(--ms-ink-soft)">{model.placeLine}</p> : null}
        </div>
      ) : null}
    </Overture>
  );
}

function Hosts({ model }: { model: MilestoneModel }) {
  const hosts = model.show("hosts") ? model.family : [];
  const message = model.show("message") ? model.message : undefined;
  if (hosts.length === 0 && !message) return null;

  return (
    <section className="ms-section ms-centre">
      {message ? <p className="ms-message">{message}</p> : null}
      {hosts.length > 0 ? (
        <div className={message ? "mt-12" : ""}>
          <p className="text-[1rem] text-(--ms-accent)">{COPY.hostsHeading}</p>
          <ul className="mt-5 flex flex-col items-center gap-4">
            {hosts.map((host, i) => (
              <li key={`${host.name}-${i}`}>
                <p className="ms-display text-[1.45rem] leading-[1.2] text-(--ms-ink)">{host.name}</p>
                {host.role ? <p className="text-[1rem] text-(--ms-ink-soft)">{host.role}</p> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

function CountdownBand({ model }: { model: MilestoneModel }) {
  const countdown = model.countdown!;
  const event = model.events.find((e) => e.startsAt === countdown.target);
  return (
    <section className="ms-band">
      <Countdown
        target={countdown.target}
        label={countdown.label}
        dateText={event ? `${event.dayLabel}, ${event.timeLabel.split(" – ")[0]}` : undefined}
      />
    </section>
  );
}

function Events({ model }: { model: MilestoneModel }) {
  const days = new Set(model.events.map((e) => e.dayLabel));
  const oneDay = days.size === 1;

  return (
    <section className="ms-section">
      <Heading>{COPY.eventsHeading}</Heading>
      {oneDay ? <p className="mt-2 text-[1.05rem] text-(--ms-accent)">{model.events[0].dayLabel}</p> : null}
      <ol className="ms-programme mt-8">
        {model.events.map((event, i) => {
          const newDay = !oneDay && event.dayLabel !== model.events[i - 1]?.dayLabel;
          const [start, end] = event.timeLabel.split(" – ");
          return (
            <li key={event.id} className="ms-event">
              {newDay ? <p className="ms-event-day">{event.dayLabel}</p> : null}
              <p className="ms-event-time">
                <span className="ms-display">{start}</span>
                {end ? <span className="ms-event-until">until {end}</span> : null}
              </p>
              <div className="min-w-0">
                <h3 className="ms-display text-[1.55rem] leading-[1.15] text-(--ms-ink)">{event.name}</h3>
                {event.venueName ? <p className="mt-1.5 text-[1.06rem] leading-snug text-(--ms-ink)">{event.venueName}</p> : null}
                {event.address ? <p className="mt-0.5 text-[1rem] leading-snug text-(--ms-ink-soft)">{event.address}</p> : null}
                {event.dressCode ? (
                  <p className="mt-2.5 text-[1rem] leading-snug text-(--ms-ink-soft)">
                    <span className="text-(--ms-accent)">{COPY.dressCode}:</span> {event.dressCode}
                  </p>
                ) : null}
                {event.notes ? <p className="mt-2 text-[1rem] leading-snug text-(--ms-ink-soft)">{event.notes}</p> : null}
                <p className="mt-3.5 flex flex-wrap gap-x-6 gap-y-2">
                  {event.directionsUrl ? (
                    <a className="ms-link" href={event.directionsUrl} target="_blank" rel="noopener noreferrer">
                      {COPY.directions}
                    </a>
                  ) : null}
                  <a className="ms-link" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">
                    {COPY.calendar}
                  </a>
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Story({ model }: { model: MilestoneModel }) {
  return (
    <section className="ms-section">
      <Heading>{COPY.storyHeading}</Heading>
      <ol className="ms-story mt-9">
        {model.moments.map((moment, i) => (
          <li key={`${moment.title}-${i}`} className="ms-moment">
            {moment.decade ? <p className="ms-decade ms-display">{moment.decade}</p> : null}
            <div className="ms-moment-body">
              {moment.date ? <p className="text-[1rem] text-(--ms-accent)">{moment.date}</p> : null}
              <h3 className="ms-display mt-0.5 text-[1.5rem] leading-[1.2] text-(--ms-ink)">{moment.title}</h3>
              {moment.text ? <p className="mt-2 max-w-[38ch] text-[1.04rem] leading-[1.7] text-(--ms-ink-soft)">{moment.text}</p> : null}
              {moment.photo ? (
                <figure className="ms-print ms-moment-photo mt-5" style={{ "--tilt": i % 2 ? "0.9deg" : "-0.7deg" } as CSSProperties}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={moment.photo} alt={moment.title} loading="lazy" decoding="async" />
                  <Corners />
                </figure>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Album({ model }: { model: MilestoneModel }) {
  const count = model.prints.length;
  return (
    <section className="ms-album">
      <div className="ms-col">
        <h2 className="ms-display ms-h2 ms-album-title">{COPY.galleryHeading}</h2>
        <ul className="ms-album-page">
          {model.prints.map((print, i) => (
            <li key={`${print.src}-${i}`} className={`ms-print ms-print-${print.shape}`} style={{ "--tilt": `${print.tilt}deg` } as CSSProperties}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={print.src} alt={`Photo ${i + 1} of ${count}, ${model.displayNames}`} loading="lazy" decoding="async" />
              <Corners />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Rsvp({ model, preview }: { model: MilestoneModel; preview: boolean }) {
  const open = model.rsvp.open || preview;
  return (
    <section className="ms-section" id="rsvp">
      <Heading>{COPY.rsvpHeading}</Heading>
      {model.rsvp.note ? <p className="mt-4 max-w-[36ch] text-[1.06rem] leading-relaxed text-(--ms-ink-soft)">{model.rsvp.note}</p> : null}
      {model.rsvp.deadlineLabel && open ? (
        <p className="mt-2 text-[1.04rem] text-(--ms-accent)">
          {COPY.rsvpDeadlinePrefix} {model.rsvp.deadlineLabel}
        </p>
      ) : null}
      <div className="mt-8 max-w-[26rem]">
        {open ? <MilestoneRsvp slug={model.slug} preview={preview} /> : <p className="text-[1.06rem] text-(--ms-ink-soft)">{COPY.rsvpClosed}</p>}
      </div>
    </section>
  );
}

function Compliments({ model }: { model: MilestoneModel }) {
  const { title, names } = model.compliments;
  return (
    <section className="ms-section ms-centre">
      <p className="ms-compliments-title">{title}</p>
      <ul className="ms-compliments mt-6">
        {names.map((name, i) => (
          <li key={`${name}-${i}`} className="ms-display">
            {name}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Contacts({ model }: { model: MilestoneModel }) {
  return (
    <section className="ms-section">
      <Heading>{COPY.contactsHeading}</Heading>
      <ul className="mt-7 flex flex-col gap-6">
        {model.contacts.map((contact) => (
          <li key={`${contact.name}-${contact.phone}`} className="flex flex-col gap-2">
            <div>
              <p className="ms-display text-[1.35rem] leading-tight text-(--ms-ink)">{contact.name}</p>
              {contact.label ? <p className="text-[1rem] text-(--ms-ink-soft)">{contact.label}</p> : null}
            </div>
            <p className="flex flex-wrap gap-x-6 gap-y-2">
              <a className="ms-link" href={contact.tel}>
                {COPY.call} {contact.phone}
              </a>
              {contact.whatsapp ? (
                <a className="ms-link" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
                  {COPY.whatsapp}
                </a>
              ) : null}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Closing({ model }: { model: MilestoneModel }) {
  return (
    <section className="ms-section ms-centre ms-closing">
      <span className="ms-plate" aria-hidden="true">
        {model.age ?? model.counter.to}
      </span>
      <p className="ms-display mt-7 text-[clamp(1.6rem,6.8vw,2.1rem)] leading-[1.25] text-(--ms-ink)">{COPY.closing}</p>
      <p className="mt-3 text-[1.05rem] text-(--ms-ink-soft)">{model.displayNames}</p>
    </section>
  );
}
