import type { CSSProperties, ReactNode } from "react";
import type { TemplateProps } from "../kit/types";
import { COPY, paletteVars } from "./config";
import { Countdown } from "./countdown";
import { displayFont, signFont, textFont } from "./fonts";
import { langOf, toNaamModel, type NaamModel } from "./model";
import { MotionRoot } from "./motion-root";
import { BrushRule, Screw } from "./ornaments";
import { Plate } from "./plate";
import { NaamRsvp } from "./rsvp";
import "./nameplate.css";

/**
 * Naam — a griha pravesh invitation that opens on the new home's gate
 * pillar, where a signwriter paints the nameplate. See DESIGN.md. All content
 * comes from the site (model.ts); palettes, copy and tempo from config.ts;
 * the painting from plate.tsx.
 */
export function NameplateHousewarming({ site, preview = false, skipIntro = false }: TemplateProps) {
  const model = toNaamModel(site);
  const showHero = model.show("hero");

  return (
    <div
      className={`nm-root nm-${model.colours.wallKind} ${displayFont.variable} ${signFont.variable} ${textFont.variable}`}
      style={paletteVars(model.colours) as CSSProperties}
    >
      <MotionRoot>
        {showHero ? (
          <Plate
            gate={!skipIntro}
            plateKind={model.colours.plateKind}
            plateName={model.plateName}
            plateWords={model.plateWords}
            nameLang={langOf(model.plateName)}
            longestWord={model.longestWord}
            totalChars={model.totalChars}
            owner={model.owner}
            ownerLang={langOf(model.owner)}
            plateAddress={model.plateAddress}
            invocation={model.invocation}
            invocationLang={langOf(model.invocation)}
            subtitle={model.subtitle}
            dateRange={model.dateRange}
            placeLine={model.placeLine}
          />
        ) : null}

        <main className="nm-body">
          {showHero && model.cover ? (
            <figure className="nm-cover">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={model.cover} alt={model.plateName} decoding="async" fetchPriority="high" />
            </figure>
          ) : null}
          {model.show("hosts") || model.show("message") ? <Hosts model={model} /> : null}
          {model.show("countdown") && model.countdown ? <CountdownSection model={model} /> : null}
          {model.show("events") && model.events.length > 0 ? <Events model={model} /> : null}
          {model.show("story") && model.story.length > 0 ? <Story model={model} /> : null}
          {model.show("gallery") && model.gallery.length > 0 ? <Gallery model={model} /> : null}
          {model.show("rsvp") && model.rsvp.enabled ? <Rsvp model={model} preview={preview} /> : null}
          {model.show("compliments") && model.compliments.names.length > 0 ? <Compliments model={model} /> : null}
          {model.show("contacts") && model.contacts.length > 0 ? <Contacts model={model} /> : null}
          <Closing model={model} />
          <footer className="nm-footer">
            {/* The platform's own site — on a guest's subdomain, "/" would be this invitation. */}
            <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.in"} className="nm-made">
              {COPY.madeWith}
            </a>
          </footer>
        </main>
      </MotionRoot>
    </div>
  );
}

/* ------------------------------------------------------------------ pieces */

function Heading({ children }: { children: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col items-start gap-2.5">
      <h2 className="nm-display nm-h2">{children}</h2>
      <BrushRule className="text-(--nm-accent)" />
    </div>
  );
}

function Hosts({ model }: { model: NaamModel }) {
  const hosts = model.show("hosts") ? model.hosts : [];
  const message = model.show("message") ? model.message : undefined;
  if (hosts.length === 0 && !message) return null;
  return (
    <section className="nm-section">
      {message ? (
        <p className="nm-message" lang={langOf(message)}>
          {message}
        </p>
      ) : null}
      {hosts.length > 0 ? (
        <div className={message ? "mt-12" : ""}>
          <p className="text-(--nm-ink-soft)">{COPY.familiesHeading}</p>
          <ul className="mt-4 flex flex-col gap-4">
            {hosts.map((host, i) => (
              <li key={`${host.name}-${i}`}>
                <p className="nm-display text-[1.45rem] leading-snug text-(--nm-ink)" lang={langOf(host.name)}>
                  {host.name}
                </p>
                {host.role ? <p className="text-(--nm-ink-soft)">{host.role}</p> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

function CountdownSection({ model }: { model: NaamModel }) {
  const countdown = model.countdown!;
  const event = model.events.find((e) => e.startsAt === countdown.target);
  return (
    <section className="nm-section">
      <Countdown target={countdown.target} label={countdown.label} dateText={event ? `${event.dayLabel}, ${event.timeLabel.split(" – ")[0]}` : undefined} />
    </section>
  );
}

function Events({ model }: { model: NaamModel }) {
  return (
    <section className="nm-section">
      <Heading>{COPY.eventsHeading}</Heading>
      <ol className="flex flex-col">
        {model.events.map((event) => (
          <li key={event.id} className="nm-event">
            <p className={`nm-tile nm-tile-${model.colours.plateKind}`} aria-label={event.dayLabel}>
              <span className="nm-tile-small">{event.date.weekdayShort}</span>
              <span className="nm-tile-day">{event.date.day}</span>
              <span className="nm-tile-small">{event.date.monthShort}</span>
            </p>
            <div className="min-w-0">
              <h3 className="nm-display text-[1.5rem] leading-[1.15] text-(--nm-ink)" lang={langOf(event.name)}>
                {event.name}
              </h3>
              <p className="nm-sign mt-1 text-[1.15rem] text-(--nm-accent)">{event.timeLabel}</p>
              {event.venueName ? <p className="mt-3 font-medium leading-snug text-(--nm-ink)">{event.venueName}</p> : null}
              {event.address ? <p className="leading-snug text-(--nm-ink-soft)">{event.address}</p> : null}
              {event.dressCode ? (
                <p className="mt-3 leading-snug text-(--nm-ink-soft)">
                  <span className="text-(--nm-ink)">{COPY.dressCode}:</span> {event.dressCode}
                </p>
              ) : null}
              {event.notes ? <p className="mt-2 leading-snug text-(--nm-ink-soft)">{event.notes}</p> : null}
              <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
                {event.directionsUrl ? (
                  <a className="nm-link" href={event.directionsUrl} target="_blank" rel="noopener noreferrer">
                    {COPY.directions}
                  </a>
                ) : null}
                <a className="nm-link" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">
                  {COPY.calendar}
                </a>
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Story({ model }: { model: NaamModel }) {
  return (
    <section className="nm-section">
      <Heading>{COPY.storyHeading}</Heading>
      <ol className="flex flex-col gap-10">
        {model.story.map((moment, i) => (
          <li key={`${moment.title}-${i}`} className="nm-moment">
            {moment.date ? <p className="nm-sign text-[1.1rem] text-(--nm-accent)">{moment.date}</p> : null}
            <h3 className="nm-display text-[1.45rem] leading-[1.15] text-(--nm-ink)" lang={langOf(moment.title)}>
              {moment.title}
            </h3>
            {moment.text ? <p className="mt-2 max-w-[36ch] leading-[1.65] text-(--nm-ink-soft)">{moment.text}</p> : null}
            {moment.photo ? (
              <figure className="nm-photo mt-5 aspect-[3/2] w-full max-w-[26rem]">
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

function Gallery({ model }: { model: NaamModel }) {
  const count = model.gallery.length;
  return (
    <section className="nm-section">
      <Heading>{COPY.galleryHeading}</Heading>
      <ul className="nm-gallery">
        {model.gallery.map((src, i) => (
          <li key={`${src}-${i}`} className={`nm-photo ${i === 0 || (count % 2 === 0 && i === count - 1) ? "nm-wide" : ""}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`Photo ${i + 1} of ${count}`} loading="lazy" decoding="async" />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Rsvp({ model, preview }: { model: NaamModel; preview: boolean }) {
  const open = model.rsvp.open || preview;
  return (
    <section className="nm-section" id="rsvp">
      <Heading>{COPY.rsvpHeading}</Heading>
      {model.rsvp.note ? <p className="max-w-[34ch] text-[1.06rem] leading-relaxed text-(--nm-ink-soft)">{model.rsvp.note}</p> : null}
      {model.rsvp.deadlineLabel && open ? (
        <p className="mt-2 text-(--nm-accent)">
          {COPY.rsvpDeadlinePrefix} {model.rsvp.deadlineLabel}
        </p>
      ) : null}
      <div className="mt-8 max-w-[26rem]">{open ? <NaamRsvp slug={model.slug} preview={preview} /> : <p className="text-[1.06rem] text-(--nm-ink-soft)">{COPY.rsvpClosed}</p>}</div>
    </section>
  );
}

function Compliments({ model }: { model: NaamModel }) {
  const { title, names } = model.compliments;
  return (
    <section className="nm-section">
      <Heading>{title}</Heading>
      <ul className={names.length > 3 ? "sm:columns-2 sm:gap-x-10" : ""}>
        {names.map((name, i) => (
          <li key={`${name}-${i}`} className="break-inside-avoid pb-4 text-[1.12rem] leading-snug text-(--nm-ink)" lang={langOf(name)}>
            {name}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Contacts({ model }: { model: NaamModel }) {
  return (
    <section className="nm-section">
      <Heading>{COPY.contactsHeading}</Heading>
      <ul className="flex flex-col gap-6">
        {model.contacts.map((contact) => (
          <li key={`${contact.name}-${contact.phone}`}>
            <p className="nm-display text-[1.3rem] leading-tight text-(--nm-ink)">{contact.name}</p>
            {contact.label ? <p className="text-(--nm-ink-soft)">{contact.label}</p> : null}
            <p className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
              <a className="nm-link" href={contact.tel}>
                {COPY.call} {contact.phone}
              </a>
              {contact.whatsapp ? (
                <a className="nm-link" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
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

function Closing({ model }: { model: NaamModel }) {
  return (
    <section className="nm-section nm-closing">
      <div className={`nm-plate nm-plate-${model.colours.plateKind} nm-plate-small`}>
        <Screw className="nm-screw-tl" />
        <Screw className="nm-screw-tr" />
        <Screw className="nm-screw-bl" />
        <Screw className="nm-screw-br" />
        <div className="nm-face">
          <p lang="sa" className="nm-closing-word">
            {COPY.closingPlate}
          </p>
        </div>
      </div>
      <p className="mt-7 text-[1.15rem] text-(--nm-ink)">{COPY.closing}</p>
      <p className="mt-2 text-(--nm-ink-soft)" lang={langOf(model.plateName)}>
        {COPY.closingSignoff}, {model.owner ?? model.plateName}
      </p>
    </section>
  );
}
