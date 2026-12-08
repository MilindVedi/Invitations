import type { CSSProperties, ReactNode } from "react";
import type { TemplateProps } from "../kit/types";
import { Board, OpenButton } from "./board";
import { COPY, paletteVars } from "./config";
import { Countdown } from "./countdown";
import { displayFont, noteFont, textFont } from "./fonts";
import { LETTERING_AT } from "./geometry";
import { langOf, toNakshaModel, type NakshaModel } from "./model";
import { MotionRoot } from "./motion-root";
import { Plan } from "./plan";
import { NakshaRsvp } from "./rsvp";
import "./naksha.css";

/**
 * Naksha — a housewarming invitation drawn as the house's floor plan. See
 * DESIGN.md. All content comes from the site (model.ts); palettes and copy
 * from config.ts; the plan's geometry and timeline from geometry.ts, drawn by
 * plan.tsx; the stage by board.tsx.
 */
export function NakshaHousewarming({ site, preview = false, skipIntro = false }: TemplateProps) {
  const model = toNakshaModel(site);
  const showHero = model.show("hero");

  return (
    <Board
      gate={showHero && !skipIntro}
      className={`nk-root ${displayFont.variable} ${textFont.variable} ${noteFont.variable}`}
      style={paletteVars(model.colours) as CSSProperties}
    >
      <MotionRoot>
        {showHero ? <Hero model={model} /> : null}

        <div className="nk-col">
          {showHero && model.cover ? (
            <figure className="nk-cover">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={model.cover} alt={model.name} decoding="async" fetchPriority="high" />
            </figure>
          ) : null}
          {model.show("message") && model.message ? <Message model={model} /> : null}
          {model.show("hosts") && model.hosts.length > 0 ? <Hosts model={model} /> : null}
          {model.show("countdown") && model.countdown ? <CountdownSection model={model} /> : null}
          {model.show("events") && model.events.length > 0 ? <Events model={model} /> : null}
          {model.show("story") && model.story.length > 0 ? <Story model={model} /> : null}
          {model.show("gallery") && model.tiles.length > 0 ? <Gallery model={model} /> : null}
          {model.show("rsvp") && model.rsvp.enabled ? <Rsvp model={model} preview={preview} /> : null}
          {model.show("compliments") && model.compliments.names.length > 0 ? <Compliments model={model} /> : null}
          {model.show("contacts") && model.contacts.length > 0 ? <Contacts model={model} /> : null}
          <Closing model={model} />
          <footer className="pb-10 pt-2">
            {/* The platform's own site — on a guest's subdomain, "/" would be this invitation. */}
            <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.in"} className="nk-made">
              {COPY.made}
            </a>
          </footer>
        </div>
      </MotionRoot>
    </Board>
  );
}

/* ------------------------------------------------------------------ pieces */

const at = (seconds: number) => ({ "--d": seconds.toFixed(2) }) as CSSProperties;

function Hero({ model }: { model: NakshaModel }) {
  return (
    <header className="nk-hero">
      <div className="nk-sheet">
        <div className="nk-drawing">
          {model.invocation ? (
            <p className="nk-invocation" lang={langOf(model.invocation)}>
              {model.invocation}
            </p>
          ) : null}
          <Plan />
          <OpenButton label={COPY.open} />
        </div>

        <div className="nk-block">
          <div className="nk-cell nk-cell-name">
            <span className="nk-cap">{COPY.blockFor}</span>
            <h1 className={`nk-display nk-name nk-name-${model.nameSize}`} data-nk-name tabIndex={-1} lang={langOf(model.name)} style={at(LETTERING_AT)}>
              <span className="nk-letter">
                {model.name}
              </span>
            </h1>
            {model.subtitle ? (
              <p className="nk-fill nk-subtitle" style={at(LETTERING_AT + 0.55)} lang={langOf(model.subtitle)}>
                {model.subtitle}
              </p>
            ) : null}
          </div>
          {model.dateCell || model.siteCell ? (
            <div className="nk-row">
              {model.dateCell ? (
                <div className="nk-cell">
                  <span className="nk-cap">{COPY.blockWhen}</span>
                  <p className="nk-fill nk-value" style={at(LETTERING_AT + 0.7)}>
                    {model.dateCell}
                    {model.timeCell ? <span className="block text-(--nk-accent)">{model.timeCell}</span> : null}
                  </p>
                </div>
              ) : null}
              {model.siteCell ? (
                <div className="nk-cell">
                  <span className="nk-cap">{COPY.blockWhere}</span>
                  <p className="nk-fill nk-value" style={at(LETTERING_AT + 0.8)}>
                    {model.siteCell.venue ? <span className="block" lang={langOf(model.siteCell.venue)}>{model.siteCell.venue}</span> : null}
                    {model.siteCell.address ? <span className="nk-address block text-(--nk-ink-soft)">{model.siteCell.address}</span> : null}
                  </p>
                </div>
              ) : null}
            </div>
          ) : null}
          <div className="nk-cell nk-foot">
            <span className="nk-note">{COPY.blockFoot}</span>
          </div>
        </div>
      </div>
    </header>
  );
}

/** Section heading: the name, then a dimension line run under it. */
function Heading({ children, lang }: { children: ReactNode; lang?: string }) {
  return (
    <div className="nk-head">
      <h2 className="nk-display nk-h2" lang={lang}>
        {children}
      </h2>
      <span className="nk-dim nk-head-dim" aria-hidden="true" />
    </div>
  );
}

function Message({ model }: { model: NakshaModel }) {
  return (
    <section className="nk-section">
      <p className="nk-message" lang={langOf(model.message)}>
        {model.message}
      </p>
    </section>
  );
}

function Hosts({ model }: { model: NakshaModel }) {
  return (
    <section className="nk-section">
      <Heading>{COPY.hostsHeading}</Heading>
      <ul className="mt-7 flex flex-col gap-5">
        {model.hosts.map((host, i) => (
          <li key={`${host.name}-${i}`}>
            <p className="nk-display text-[1.45rem] leading-snug" lang={langOf(host.name)}>
              {host.name}
            </p>
            {host.role ? <p className="text-(--nk-ink-soft)">{host.role}</p> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

function CountdownSection({ model }: { model: NakshaModel }) {
  const countdown = model.countdown!;
  const event = model.events.find((e) => e.startsAt === countdown.target);
  return (
    <section className="nk-section">
      <Countdown target={countdown.target} label={countdown.label} dateText={event ? `${event.dayLabel}, ${event.timeLabel.split(" – ")[0]}` : undefined} />
    </section>
  );
}

function Events({ model }: { model: NakshaModel }) {
  const numbered = model.events.length > 1;
  return (
    <section className="nk-section">
      <Heading>{COPY.eventsHeading}</Heading>
      <ol className="mt-8 flex flex-col gap-5">
        {model.events.map((event, i) => (
          <li key={event.id} className="nk-detail-box">
            {numbered ? (
              <span className="nk-callout" aria-hidden="true">
                {i + 1}
              </span>
            ) : null}
            <p className="nk-note text-[1.05rem] text-(--nk-ink-soft)">{event.dayLabel}</p>
            <h3 className="nk-display nk-event-name" lang={langOf(event.name)}>
              {event.name}
            </h3>
            <p className="mt-1 text-[1.05rem] font-medium text-(--nk-accent)">{event.timeLabel}</p>
            {event.venueName || event.address ? (
              <div className="mt-4">
                {event.venueName ? (
                  <p className="text-[1.06rem] leading-snug" lang={langOf(event.venueName)}>
                    {event.venueName}
                  </p>
                ) : null}
                {event.address ? <p className="mt-0.5 leading-snug text-(--nk-ink-soft)">{event.address}</p> : null}
              </div>
            ) : null}
            {event.dressCode ? (
              <p className="mt-3 leading-snug text-(--nk-ink-soft)">
                <span className="text-(--nk-ink)">{COPY.dressCode}:</span> {event.dressCode}
              </p>
            ) : null}
            {event.notes ? <p className="mt-2 leading-snug text-(--nk-ink-soft)">{event.notes}</p> : null}
            <div className="mt-3 flex flex-wrap gap-x-7">
              {event.directionsUrl ? (
                <a className="nk-link" href={event.directionsUrl} target="_blank" rel="noopener noreferrer">
                  {COPY.directions}
                </a>
              ) : null}
              <a className="nk-link" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">
                {COPY.calendar}
              </a>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** The story as the drawing's revision history: each step a revision, marked with a delta. */
function Story({ model }: { model: NakshaModel }) {
  return (
    <section className="nk-section">
      <Heading>{COPY.storyHeading}</Heading>
      <ol className="nk-revisions mt-8">
        {model.story.map((moment, i) => (
          <li key={`${moment.title}-${i}`} className="nk-revision">
            <span className="nk-delta" aria-hidden="true">
              <svg viewBox="0 0 28 24">
                <path d="M14 2 L26 22 H2 Z" />
              </svg>
              <span>{String.fromCharCode(65 + (i % 26))}</span>
            </span>
            <div className="min-w-0">
              {moment.date ? <p className="nk-note text-[1.02rem] text-(--nk-accent)">{moment.date}</p> : null}
              <h3 className="nk-display nk-story-title" lang={langOf(moment.title)}>
                {moment.title}
              </h3>
              {moment.text ? (
                <p className="mt-1.5 max-w-[38ch] leading-relaxed text-(--nk-ink-soft)" lang={langOf(moment.text)}>
                  {moment.text}
                </p>
              ) : null}
              {moment.photo ? (
                <figure className="nk-photo mt-4">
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

function Gallery({ model }: { model: NakshaModel }) {
  const count = model.tiles.length;
  return (
    <section className="nk-section">
      <Heading>{COPY.galleryHeading}</Heading>
      <ul className="nk-tiles mt-8">
        {model.tiles.map((tile, i) => (
          <li key={`${tile.src}-${i}`} className={`nk-photo ${tile.span === "full" ? "nk-tile-full" : ""}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={tile.src} alt={`Photo ${i + 1} of ${count}, ${model.name}`} loading="lazy" decoding="async" />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Rsvp({ model, preview }: { model: NakshaModel; preview: boolean }) {
  const open = model.rsvp.open || preview;
  return (
    <section className="nk-section" id="rsvp">
      <Heading>{COPY.rsvpHeading}</Heading>
      {model.rsvp.note ? <p className="mt-6 max-w-[36ch] text-[1.08rem] leading-relaxed text-(--nk-ink-soft)">{model.rsvp.note}</p> : null}
      {model.rsvp.deadlineLabel && open ? (
        <p className="mt-2 text-(--nk-accent)">
          {COPY.rsvpDeadlinePrefix} {model.rsvp.deadlineLabel}
        </p>
      ) : null}
      <div className="mt-8 max-w-[26rem]">
        {open ? <NakshaRsvp slug={model.slug} preview={preview} /> : <p className="text-[1.08rem] text-(--nk-ink-soft)">{COPY.rsvpClosed}</p>}
      </div>
    </section>
  );
}

function Compliments({ model }: { model: NakshaModel }) {
  const { title, names } = model.compliments;
  return (
    <section className="nk-section">
      <Heading lang={langOf(title)}>{title}</Heading>
      <ul className={`mt-7 ${names.length > 4 ? "sm:columns-2 sm:gap-x-10" : ""}`}>
        {names.map((name, i) => (
          <li key={`${name}-${i}`} className="break-inside-avoid pb-3 text-[1.15rem] leading-snug" lang={langOf(name)}>
            {name}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Contacts({ model }: { model: NakshaModel }) {
  return (
    <section className="nk-section">
      <Heading>{COPY.contactsHeading}</Heading>
      <ul className="mt-7 flex flex-col gap-6">
        {model.contacts.map((contact, i) => (
          <li key={`${contact.phone}-${i}`}>
            <p className="nk-display text-[1.35rem] leading-tight" lang={langOf(contact.name)}>
              {contact.name}
            </p>
            {contact.label ? <p className="text-(--nk-ink-soft)">{contact.label}</p> : null}
            <div className="flex flex-wrap gap-x-7">
              <a className="nk-link" href={contact.tel}>
                {COPY.call}
              </a>
              {contact.whatsapp ? (
                <a className="nk-link" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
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

function Closing({ model }: { model: NakshaModel }) {
  return (
    <section className="nk-closing">
      <p className="nk-display text-[clamp(1.75rem,7.5vw,2.4rem)] leading-[1.15]">{COPY.closing}</p>
      <p className="mt-4 text-(--nk-ink-soft)" lang={langOf(model.name)}>
        {COPY.closingSignoff}, {model.name}
      </p>
    </section>
  );
}
