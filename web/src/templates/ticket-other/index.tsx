import type { CSSProperties, ReactNode } from "react";
import type { KitEvent } from "../kit/model";
import type { TemplateProps } from "../kit/types";
import { Booking } from "./booking";
import { TicketCard } from "./card";
import { COPY, paletteVars } from "./config";
import { Countdown } from "./countdown";
import { printFont, smallFont, textFont } from "./fonts";
import { toTicketModel, type TicketModel } from "./model";
import { MotionRoot } from "./motion-root";
import { TicketRsvp } from "./rsvp";
import "./ticket.css";

/**
 * Ticket — any get-together, as an old cardboard railway ticket. See
 * DESIGN.md: the booking window issues the guest's ticket (dating press,
 * thunk, TC's punch), then a quiet page with one timetable board. All content
 * comes from the site (model.ts); template choices from config.ts.
 */
export function TicketOther({ site, preview = false, skipIntro = false }: TemplateProps) {
  const model = toTicketModel(site);
  const page = <Page model={model} preview={preview} />;

  return (
    <div className={`tk-root ${printFont.variable} ${smallFont.variable} ${textFont.variable}`} style={paletteVars(model.colours) as CSSProperties}>
      <MotionRoot>
        {model.show("hero") ? (
          <Booking
            before={<Before model={model} />}
            card={<TicketCard model={model} />}
            after={<After model={model} />}
            skipIntro={skipIntro}
            rememberKey={preview ? null : `welcomeme.opened.${model.slug}`}
          >
            {page}
          </Booking>
        ) : (
          <div className="tk-booking" data-tk-stage="open">
            <div className="tk-page">{page}</div>
          </div>
        )}
      </MotionRoot>
    </div>
  );
}

/* ------------------------------------------------------------------ hero */

function Before({ model }: { model: TicketModel }) {
  return (
    <>
      {model.invocation ? <p className="tk-invocation">{model.invocation}</p> : null}
      <p className="tk-kicker">{model.inviteLine}</p>
    </>
  );
}

function After({ model }: { model: TicketModel }) {
  return (
    <>
      <h1 className={`tk-title tk-title-${model.titleSize}`}>{model.title}</h1>
      {model.subtitle ? <p className="tk-subtitle">{model.subtitle}</p> : null}
    </>
  );
}

/* ------------------------------------------------------------------ page */

function Page({ model, preview }: { model: TicketModel; preview: boolean }) {
  return (
    <main className="tk-main">
      <Welcome model={model} />
      {model.show("countdown") && model.countdown ? <CountdownBlock model={model} /> : null}
      {model.show("events") && model.events.length > 0 ? <Events events={model.events} /> : null}
      {model.show("story") && model.story.length > 0 ? <Story model={model} /> : null}
      {model.show("gallery") && model.gallery.length > 0 ? <Gallery model={model} /> : null}
      {model.show("rsvp") && model.rsvp.enabled ? <Rsvp model={model} preview={preview} /> : null}
      {model.show("compliments") && model.compliments.names.length > 0 ? <Compliments model={model} /> : null}
      {model.show("contacts") && model.contacts.length > 0 ? <Contacts model={model} /> : null}
      <Closing model={model} />
      <footer className="tk-col pb-10 pt-2">
        {/* The platform's own site — on a guest's subdomain, "/" would be this invitation. */}
        <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.in"} className="tk-made">
          {COPY.madeWith}
        </a>
      </footer>
    </main>
  );
}

function Section({ children, className = "", labelledBy }: { children: ReactNode; className?: string; labelledBy?: string }) {
  return (
    <section className={`tk-section ${className}`} aria-labelledby={labelledBy}>
      <div className="tk-col">{children}</div>
    </section>
  );
}

function Heading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="tk-h2">
      {children}
    </h2>
  );
}

/** Cover photo, the hosts' note and the hosts. */
function Welcome({ model }: { model: TicketModel }) {
  const message = model.show("message") ? model.message : undefined;
  const hosts = model.show("hosts") ? model.hosts : [];
  const cover = model.show("hero") ? model.cover : undefined;
  if (!message && hosts.length === 0 && !cover) return null;

  return (
    <section className="tk-section" aria-label={model.title}>
      <div className={`tk-col ${cover ? "tk-welcome-grid" : ""}`}>
        {cover ? (
          <figure className="tk-photo tk-cover">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cover} alt={model.title} loading="lazy" decoding="async" />
          </figure>
        ) : null}
        <div className="flex flex-col">
          {message ? <p className="tk-message">{message}</p> : null}
          {hosts.length > 0 ? (
            <div className={message ? "mt-8" : ""}>
              <p className="tk-label">{message ? COPY.messageSignoff : COPY.hostsHeading}</p>
              <ul className="mt-3 flex flex-col gap-3">
                {hosts.map((host, i) => (
                  <li key={`${host.name}-${i}`} className="flex items-center gap-3.5">
                    {host.photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={host.photo} alt={host.name} loading="lazy" decoding="async" className="tk-host-photo" />
                    ) : null}
                    <div className="min-w-0">
                      <p className="text-[1.4rem] font-semibold leading-tight text-(--tk-text)">{host.name}</p>
                      {host.role ? <p className="text-[1rem] text-(--tk-text-soft)">{host.role}</p> : null}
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

function CountdownBlock({ model }: { model: TicketModel }) {
  const countdown = model.countdown!;
  const event = model.events.find((e) => e.startsAt === countdown.target);
  return (
    <section className="tk-section tk-count" aria-label={`${COPY.countdownUntil} ${countdown.label}`}>
      <div className="tk-col">
        <Countdown target={countdown.target} label={countdown.label} dateText={event ? `${event.date.weekday}, ${event.date.day} ${event.date.month}` : undefined} />
      </div>
    </section>
  );
}

/** The one timetable board: times lead, a date strip wherever the day changes. */
function Events({ events }: { events: KitEvent[] }) {
  return (
    <Section labelledBy="tk-events">
      <Heading id="tk-events">{COPY.eventsHeading}</Heading>
      <div className="tk-board mt-8">
        <div className="tk-board-head" aria-hidden="true">
          <span>{COPY.eventsTime}</span>
          <span>{COPY.eventsWhat}</span>
        </div>
        <ol>
          {events.map((event, i) => {
            const newDay = i === 0 || events[i - 1].dayLabel !== event.dayLabel;
            const [start, end] = event.timeLabel.split(" – ");
            return (
              <li key={event.id} className="tk-board-row">
                {newDay ? <p className="tk-board-day">{event.dayLabel}</p> : null}
                <div className="tk-board-grid">
                  <p className="tk-board-time">
                    {start}
                    {end ? <span className="tk-board-until">{end}</span> : null}
                  </p>
                  <div className="min-w-0">
                    <h3 className="text-[1.45rem] font-semibold leading-tight text-(--tk-board-ink)">{event.name}</h3>
                    {event.venueName || event.address ? (
                      <p className="mt-2 text-[1.04rem] leading-snug text-(--tk-board-ink)">
                        {event.venueName}
                        {event.address ? <span className="block text-(--tk-board-soft)">{event.address}</span> : null}
                      </p>
                    ) : null}
                    {event.dressCode ? (
                      <p className="mt-2 text-[1rem] text-(--tk-board-ink)">
                        <span className="text-(--tk-board-soft)">{COPY.dressLabel}: </span>
                        {event.dressCode}
                      </p>
                    ) : null}
                    {event.notes ? <p className="mt-2 max-w-[34ch] text-[1rem] leading-relaxed text-(--tk-board-soft)">{event.notes}</p> : null}
                    <div className="mt-4 flex flex-wrap gap-2.5">
                      {event.directionsUrl ? (
                        <a className="tk-btn tk-btn-board" href={event.directionsUrl} target="_blank" rel="noopener noreferrer">
                          {COPY.directions}
                        </a>
                      ) : null}
                      <a className="tk-btn tk-btn-board" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">
                        {COPY.calendar}
                      </a>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </Section>
  );
}

/** Moments as stations on a strip map. */
function Story({ model }: { model: TicketModel }) {
  return (
    <Section labelledBy="tk-story">
      <Heading id="tk-story">{COPY.storyHeading}</Heading>
      <ol className="tk-route mt-10">
        {model.story.map((moment, i) => (
          <li key={`${moment.title}-${i}`} className="tk-station">
            {moment.date ? <p className="tk-small text-[1.05rem] text-(--tk-accent)">{moment.date}</p> : null}
            <h3 className="text-[1.5rem] font-semibold leading-tight text-(--tk-text)">{moment.title}</h3>
            {moment.text ? <p className="mt-2 max-w-[34ch] text-[1.06rem] leading-relaxed text-(--tk-text-soft)">{moment.text}</p> : null}
            {moment.photo ? (
              <figure className="tk-photo mt-5 aspect-[4/3] max-w-[24rem]">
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

function Gallery({ model }: { model: TicketModel }) {
  const count = model.gallery.length;
  return (
    <Section labelledBy="tk-gallery">
      <Heading id="tk-gallery">{COPY.galleryHeading}</Heading>
      <ul className="tk-gallery mt-8">
        {model.gallery.map((src, i) => (
          <li key={`${src}-${i}`} className={`tk-photo ${i % 3 === 0 || (i === count - 1 && i % 3 === 1) ? "tk-wide" : ""}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`${model.title}, photograph ${i + 1} of ${count}`} loading="lazy" decoding="async" />
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Rsvp({ model, preview }: { model: TicketModel; preview: boolean }) {
  const open = model.rsvp.open || preview;
  return (
    <Section labelledBy="tk-rsvp">
      <div id="rsvp" />
      <Heading id="tk-rsvp">{COPY.rsvpHeading}</Heading>
      {model.rsvp.note ? <p className="mt-4 max-w-[34ch] text-[1.08rem] leading-relaxed text-(--tk-text-soft)">{model.rsvp.note}</p> : null}
      {model.rsvp.deadlineLabel && open ? (
        <p className="mt-2 text-[1.04rem] text-(--tk-accent)">
          {COPY.rsvpDeadline} {model.rsvp.deadlineLabel}
        </p>
      ) : null}
      <div className="mt-9">{open ? <TicketRsvp slug={model.slug} preview={preview} /> : <p className="text-[1.08rem] text-(--tk-text-soft)">{COPY.rsvpClosed}</p>}</div>
    </Section>
  );
}

function Compliments({ model }: { model: TicketModel }) {
  const names = model.compliments.names;
  return (
    <Section labelledBy="tk-compliments">
      <Heading id="tk-compliments">{model.compliments.title}</Heading>
      <ul className={`mt-8 ${names.length > 4 ? "sm:columns-2 sm:gap-x-10" : ""}`}>
        {names.map((name, i) => (
          <li key={`${name}-${i}`} className="tk-compliment">
            {name}
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Contacts({ model }: { model: TicketModel }) {
  return (
    <Section labelledBy="tk-contacts">
      <Heading id="tk-contacts">{COPY.contactsHeading}</Heading>
      <ul className="mt-8 flex flex-col gap-7">
        {model.contacts.map((contact) => (
          <li key={`${contact.name}-${contact.phone}`} className="flex flex-col gap-2.5">
            <div>
              <p className="text-[1.35rem] font-semibold leading-tight text-(--tk-text)">{contact.name}</p>
              {contact.label ? <p className="text-[1rem] text-(--tk-text-soft)">{contact.label}</p> : null}
            </div>
            <div className="flex flex-wrap gap-2.5">
              <a className="tk-btn" href={contact.tel}>
                {COPY.call}
              </a>
              {contact.whatsapp ? (
                <a className="tk-btn" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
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

function Closing({ model }: { model: TicketModel }) {
  return (
    <section className="tk-section tk-closing">
      <div className="tk-col">
        <p className="tk-closing-line">{COPY.closing}</p>
        {model.hostNames ? (
          <p className="mt-4 text-[1.1rem] text-(--tk-text-soft)">
            {COPY.closingSignoff} {model.hostNames}
          </p>
        ) : null}
      </div>
    </section>
  );
}
