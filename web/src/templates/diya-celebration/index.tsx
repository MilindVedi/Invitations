import type { CSSProperties, ReactNode } from "react";
import type { KitEvent } from "../kit/model";
import type { TemplateProps } from "../kit/types";
import { MiniDiya } from "./art";
import { COPY, paletteFor, paletteVars } from "./config";
import { Countdown } from "./countdown";
import { displayFont, textFont } from "./fonts";
import { Courtyard } from "./lamps";
import { toDiyaModel, type DiyaModel } from "./model";
import { DiyaRsvp } from "./rsvp";
import "./diya.css";

/**
 * Diya — a festive gathering at home. See DESIGN.md: a dark courtyard the
 * guest lights lamp by lamp, then a calm lamp-lit page. All content comes from
 * the site (model.ts); all template-level choices from config.ts.
 */
export function DiyaCelebration({ site, preview = false, skipIntro = false }: TemplateProps) {
  const model = toDiyaModel(site);
  const palette = paletteFor(model.palette);
  const page = <Page model={model} preview={preview} />;

  return (
    <div className={`dy-root ${displayFont.variable} ${textFont.variable}`} style={paletteVars(palette) as CSSProperties}>
      {model.show("hero") ? (
        <Courtyard lines={heroLines(model)} seed={model.slug + model.title} skipIntro={skipIntro} rememberKey={preview ? null : `welcomeme.opened.${model.slug}`}>
          {page}
        </Courtyard>
      ) : (
        <div className="dy-court" data-dy-stage="open">
          <div className="dy-page">{page}</div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ hero */

function heroLines(model: DiyaModel): ReactNode[] {
  const first = model.events[0];
  const lines: ReactNode[] = [
    <div key="invite" className="flex flex-col gap-2">
      {model.invocation ? (
        <p className="dy-display dy-invocation" lang={model.invocationHindi ? "hi" : undefined}>
          {model.invocation}
        </p>
      ) : null}
      <p className="dy-kicker">{model.inviteLine}</p>
    </div>,
    <div key="title">
      <h1 className={`dy-display dy-title dy-title-${model.titleSize}`}>{model.title}</h1>
      {model.subtitle ? <p className="dy-subtitle">{model.subtitle}</p> : null}
    </div>,
  ];
  if (first) {
    lines.push(
      <p key="date" className="dy-display dy-dateline">
        {first.dayLabel}
        <span className="block text-(--dy-text-soft)">{first.timeLabel.split(" – ")[0]}</span>
      </p>,
    );
    if (first.venueName || first.address) {
      lines.push(
        <p key="place" className="dy-placeline">
          {first.venueName ?? first.address}
          {first.venueName && first.address ? <span className="block text-(--dy-text-soft)">{first.address}</span> : null}
        </p>,
      );
    }
  }
  return lines;
}

/* ------------------------------------------------------------------ page */

function Page({ model, preview }: { model: DiyaModel; preview: boolean }) {
  return (
    <main className="dy-main">
      <Welcome model={model} />
      {model.show("countdown") && model.countdown ? <CountdownBlock model={model} /> : null}
      {model.show("events") && model.events.length > 0 ? <Events events={model.events} /> : null}
      {model.show("story") && model.story.length > 0 ? <Story model={model} /> : null}
      {model.show("gallery") && model.gallery.length > 0 ? <Gallery model={model} /> : null}
      {model.show("rsvp") && model.rsvp.enabled ? <Rsvp model={model} preview={preview} /> : null}
      {model.show("compliments") && model.compliments.names.length > 0 ? <Compliments model={model} /> : null}
      {model.show("contacts") && model.contacts.length > 0 ? <Contacts model={model} /> : null}
      <Closing model={model} />
      <footer className="dy-col pb-10 pt-2">
        {/* The platform's own site — on a guest's subdomain, "/" would be this invitation. */}
        <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.com"} className="dy-made">
          {COPY.madeWith}
        </a>
      </footer>
    </main>
  );
}

function Section({ children, className = "", labelledBy }: { children: ReactNode; className?: string; labelledBy?: string }) {
  return (
    <section className={`dy-section ${className}`} aria-labelledby={labelledBy}>
      <div className="dy-col">{children}</div>
    </section>
  );
}

function Heading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="dy-display dy-h2">
      {children}
    </h2>
  );
}

/** Cover photo, the hosts' note and the hosts — the first thing inside the door. */
function Welcome({ model }: { model: DiyaModel }) {
  const message = model.show("message") ? model.message : undefined;
  const hosts = model.show("hosts") ? model.hosts : [];
  const cover = model.cover;
  if (!message && hosts.length === 0 && !cover) return null;

  return (
    <section className="dy-section dy-welcome" aria-label={model.title}>
      <div className={`dy-col ${cover ? "dy-welcome-grid" : ""}`}>
        {cover ? (
          <figure className="dy-photo dy-cover">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cover} alt={model.title} loading="lazy" decoding="async" />
          </figure>
        ) : null}
        <div className="flex flex-col">
          {message ? <p className="dy-message">{message}</p> : null}
          {hosts.length > 0 ? (
            <div className={message ? "mt-8" : ""}>
              <p className="dy-label">{message ? COPY.messageSignoff : COPY.hostsHeading}</p>
              <ul className="mt-3 flex flex-col gap-3">
                {hosts.map((host, i) => (
                  <li key={`${host.name}-${i}`} className="flex items-center gap-3.5">
                    {host.photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={host.photo} alt={host.name} loading="lazy" decoding="async" className="dy-host-photo" />
                    ) : null}
                    <div>
                      <p className="dy-display text-[1.45rem] leading-tight text-(--dy-text)">{host.name}</p>
                      {host.role ? <p className="text-[0.98rem] text-(--dy-text-soft)">{host.role}</p> : null}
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

function CountdownBlock({ model }: { model: DiyaModel }) {
  const countdown = model.countdown!;
  const event = model.events.find((e) => e.startsAt === countdown.target);
  return (
    <section className="dy-section dy-count" aria-label={COPY.countdownUntil + " " + countdown.label}>
      <div className="dy-col">
        <Countdown target={countdown.target} label={countdown.label} dateText={event ? `${event.dayLabel.split(", ")[0]}, ${event.date.day} ${event.date.month}` : undefined} />
      </div>
    </section>
  );
}

function Events({ events }: { events: KitEvent[] }) {
  return (
    <Section labelledBy="dy-events">
      <Heading id="dy-events">{COPY.eventsHeading}</Heading>
      <ol className="dy-thread mt-10">
        {events.map((event, i) => {
          const sameDay = i > 0 && events[i - 1].dayLabel === event.dayLabel;
          return (
            <li key={event.id} className="dy-stop">
              <MiniDiya className="dy-stop-diya" />
              {!sameDay ? <p className="text-[1rem] text-(--dy-text-soft)">{event.dayLabel}</p> : null}
              <p className="dy-display dy-time">
                {event.timeLabel.split(" – ")[0]}
                {event.timeLabel.includes(" – ") ? (
                  <span className="ml-2 text-[1.05rem] font-normal text-(--dy-text-soft)">
                    {COPY.timeTo} {event.timeLabel.split(" – ")[1]}
                  </span>
                ) : null}
              </p>
              <h3 className="dy-display mt-1 text-[1.6rem] leading-tight text-(--dy-text)">{event.name}</h3>
              {event.venueName || event.address ? (
                <p className="mt-3 text-[1.06rem] leading-snug text-(--dy-text)">
                  {event.venueName}
                  {event.address ? <span className="block text-(--dy-text-soft)">{event.address}</span> : null}
                </p>
              ) : null}
              {event.dressCode ? (
                <p className="mt-3 text-[1.02rem] text-(--dy-text)">
                  <span className="text-(--dy-text-soft)">{COPY.dressLabel}: </span>
                  {event.dressCode}
                </p>
              ) : null}
              {event.notes ? <p className="mt-2 max-w-[34ch] text-[1.02rem] leading-relaxed text-(--dy-text-soft)">{event.notes}</p> : null}
              <div className="mt-5 flex flex-wrap gap-2.5">
                {event.directionsUrl ? (
                  <a className="dy-btn" href={event.directionsUrl} target="_blank" rel="noopener noreferrer">
                    {COPY.directions}
                  </a>
                ) : null}
                <a className="dy-btn" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">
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

function Story({ model }: { model: DiyaModel }) {
  return (
    <Section labelledBy="dy-story">
      <Heading id="dy-story">{COPY.storyHeading}</Heading>
      <ol className="mt-10 flex flex-col gap-12">
        {model.story.map((moment, i) => (
          <li key={`${moment.title}-${i}`} className="dy-moment">
            {moment.photo ? (
              <figure className="dy-photo aspect-[4/3]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={moment.photo} alt={moment.title} loading="lazy" decoding="async" />
              </figure>
            ) : null}
            <div>
              {moment.date ? <p className="dy-display text-[1.15rem] text-(--dy-accent)">{moment.date}</p> : null}
              <h3 className="dy-display text-[1.6rem] leading-tight text-(--dy-text)">{moment.title}</h3>
              {moment.text ? <p className="mt-2 max-w-[34ch] text-[1.06rem] leading-relaxed text-(--dy-text-soft)">{moment.text}</p> : null}
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

function Gallery({ model }: { model: DiyaModel }) {
  return (
    <section className="dy-section" aria-labelledby="dy-gallery">
      <div className="dy-col">
        <Heading id="dy-gallery">{COPY.galleryHeading}</Heading>
      </div>
      <ul className="dy-strip mt-8" aria-label={COPY.galleryLabel}>
        {model.gallery.map((src, i) => (
          <li key={`${src}-${i}`} className="dy-photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`${model.title}, photograph ${i + 1} of ${model.gallery.length}`} loading="lazy" decoding="async" />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Rsvp({ model, preview }: { model: DiyaModel; preview: boolean }) {
  return (
    <Section labelledBy="dy-rsvp">
      <Heading id="dy-rsvp">{COPY.rsvpHeading}</Heading>
      {model.rsvp.note ? <p className="mt-4 max-w-[34ch] text-[1.08rem] leading-relaxed text-(--dy-text-soft)">{model.rsvp.note}</p> : null}
      {model.rsvp.deadlineLabel ? (
        <p className="mt-2 text-[1.02rem] text-(--dy-accent)">
          {COPY.rsvpDeadline} {model.rsvp.deadlineLabel}
        </p>
      ) : null}
      <div className="mt-9">
        {model.rsvp.open ? <DiyaRsvp slug={model.slug} preview={preview} /> : <p className="text-[1.08rem] text-(--dy-text-soft)">{COPY.rsvpClosed}</p>}
      </div>
    </Section>
  );
}

/** The families sending their wishes — a small lit lamp beside each name, still, like the event stops. */
function Compliments({ model }: { model: DiyaModel }) {
  const names = model.compliments.names;
  return (
    <Section labelledBy="dy-compliments">
      <Heading id="dy-compliments">{model.compliments.title}</Heading>
      <ul className={`mt-8 ${names.length > 4 ? "sm:columns-2 sm:gap-x-10" : ""}`}>
        {names.map((name, i) => (
          <li key={`${name}-${i}`} className="flex break-inside-avoid items-baseline gap-3 pb-4">
            <MiniDiya className="h-[1.1rem] w-auto shrink-0 translate-y-0.5" />
            <span className="dy-display text-[1.3rem] leading-snug text-pretty text-(--dy-text)">{name}</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Contacts({ model }: { model: DiyaModel }) {
  return (
    <Section labelledBy="dy-contacts">
      <Heading id="dy-contacts">{COPY.contactsHeading}</Heading>
      <ul className="mt-8 flex flex-col gap-7">
        {model.contacts.map((contact) => (
          <li key={contact.phone} className="flex flex-col gap-2.5">
            <div>
              <p className="dy-display text-[1.4rem] leading-tight text-(--dy-text)">{contact.name}</p>
              {contact.label ? <p className="text-[0.98rem] text-(--dy-text-soft)">{contact.label}</p> : null}
            </div>
            <div className="flex flex-wrap gap-2.5">
              <a className="dy-btn" href={contact.tel}>
                {COPY.call}
              </a>
              {contact.whatsapp ? (
                <a className="dy-btn" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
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

function Closing({ model }: { model: DiyaModel }) {
  return (
    <section className="dy-section dy-closing">
      <div className="dy-col">
        <div className="flex items-end gap-1" aria-hidden="true">
          <MiniDiya flicker className="h-10 w-auto" style={{ "--dy-fl-d": "2.6s" } as CSSProperties} />
          <MiniDiya flicker className="mb-2 h-8 w-auto" style={{ "--dy-fl-d": "3.1s", "--dy-fl-o": "-1.2s" } as CSSProperties} />
          <MiniDiya flicker className="mb-4 h-6 w-auto" style={{ "--dy-fl-d": "2.3s", "--dy-fl-o": "-0.5s" } as CSSProperties} />
        </div>
        <p className="dy-display mt-6 text-[clamp(2.1rem,9vw,3.2rem)] leading-[1.02] text-(--dy-text)">{COPY.closing}</p>
        {model.hostNames ? <p className="mt-3 text-[1.1rem] text-(--dy-text-soft)">{model.hostNames}</p> : null}
      </div>
    </section>
  );
}
