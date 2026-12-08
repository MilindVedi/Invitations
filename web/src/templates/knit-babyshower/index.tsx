import type { CSSProperties, ReactNode } from "react";
import type { TemplateProps } from "../kit/types";
import { COPY, paletteVars } from "./config";
import { Countdown } from "./countdown";
import { displayFont, textFont } from "./fonts";
import { Ball, StitchRow, Sweater } from "./knit";
import { toKnitModel, type KnitModel } from "./model";
import { MotionRoot } from "./motion-root";
import { KnitRsvp } from "./rsvp";
import { Gate, Stage } from "./stage";
import "./knit.css";

/**
 * Sweater — a baby shower invitation in Nani's knitting. See DESIGN.md. All
 * content comes from the site (model.ts); palettes and copy from config.ts;
 * the knitting from chart.ts and knit.tsx; the intro from stage.tsx.
 */
export function KnitBabyShower({ site, preview = false, skipIntro = false }: TemplateProps) {
  const model = toKnitModel(site);
  const showHero = model.show("hero");

  return (
    <Stage
      gate={showHero && !skipIntro}
      className={`kn-root ${displayFont.variable} ${textFont.variable}`}
      style={paletteVars(model.colours) as CSSProperties}
    >
      <MotionRoot>
        {showHero ? <Hero model={model} /> : null}

        <div className="kn-col">
          {showHero && model.cover ? (
            <figure className="kn-cover">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={model.cover} alt={model.displayNames} decoding="async" />
            </figure>
          ) : null}
          {model.show("hosts") || model.show("message") ? <Hosts model={model} /> : null}
          {model.show("countdown") && model.countdown ? <CountdownSection model={model} /> : null}
          {model.show("events") && model.events.length > 0 ? <Events model={model} /> : null}
          {model.show("story") && model.story.length > 0 ? <Story model={model} /> : null}
          {model.show("gallery") && model.tiles.length > 0 ? <Gallery model={model} /> : null}
          {model.show("rsvp") && model.rsvp.enabled ? <Rsvp model={model} preview={preview} /> : null}
          {model.show("compliments") && model.compliments.names.length > 0 ? <Compliments model={model} /> : null}
          {model.show("contacts") && model.contacts.length > 0 ? <Contacts model={model} /> : null}
          <Closing model={model} />
          <footer className="pb-10 pt-2 text-center">
            {/* The platform's own site — on a guest's subdomain, "/" would be this invitation. */}
            <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.in"} className="kn-made">
              {COPY.madeWith}
            </a>
          </footer>
        </div>
      </MotionRoot>
    </Stage>
  );
}

/* ------------------------------------------------------------------ pieces */

const beat = (k: number) => ({ "--k": k }) as CSSProperties;

function Heading({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-3">
      <h2 className="kn-display kn-h2">{children}</h2>
      <StitchRow />
    </div>
  );
}

function Hero({ model }: { model: KnitModel }) {
  const [first, second] = model.names;
  return (
    <header className="kn-hero">
      <div className="kn-hero-art">
        <Sweater chart={model.chart} seed={model.seed} label={`${COPY.sweaterAlt} ${model.knittedLabel}`} />
      </div>

      <div className="kn-hero-text">
        {model.invocation ? (
          <p className="kn-after kn-invocation" style={beat(0)}>
            {model.invocation}
          </p>
        ) : null}
        <h1 className="kn-display kn-names kn-after" style={{ ...beat(0), "--len": model.longestWord } as CSSProperties} data-kn-names tabIndex={-1}>
          {second ? (
            <>
              <span className="kn-name">{first}</span>
              <span className="kn-amp" aria-hidden="true">
                &amp;
              </span>
              <span className="sr-only"> {COPY.and} </span>
              <span className="kn-name">{second}</span>
            </>
          ) : (
            <span className="kn-name">{first}</span>
          )}
        </h1>
        {model.subtitle ? (
          <p className="kn-after kn-subtitle" style={beat(1)}>
            {model.subtitle}
          </p>
        ) : null}
        {model.dateRange || model.placeLine ? (
          <div className="kn-after mt-6" style={beat(2)}>
            {model.dateRange ? <p className="kn-display kn-hero-date">{model.dateRange}</p> : null}
            {model.placeLine ? <p className="mt-1 text-(--kn-ink-soft)">{model.placeLine}</p> : null}
          </div>
        ) : null}
        <Gate line={COPY.gateLine} label={COPY.open} />
      </div>
    </header>
  );
}

function Hosts({ model }: { model: KnitModel }) {
  const hosts = model.show("hosts") ? model.family : [];
  const message = model.show("message") ? model.message : undefined;
  if (hosts.length === 0 && !message) return null;

  return (
    <section className="kn-section">
      {message ? <p className="kn-message">{message}</p> : null}
      {hosts.length > 0 ? (
        <div className={message ? "mt-12" : ""}>
          <Heading>{COPY.hostsHeading}</Heading>
          <ul className="mt-7 flex flex-col gap-5">
            {hosts.map((host, i) => (
              <li key={`${host.name}-${i}`}>
                <p className="kn-display text-[1.45rem] leading-snug">{host.name}</p>
                {host.role ? <p className="text-(--kn-ink-soft)">{host.role}</p> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

function CountdownSection({ model }: { model: KnitModel }) {
  const countdown = model.countdown!;
  const event = model.events.find((e) => e.startsAt === countdown.target);
  return (
    <section className="kn-section">
      <div className="kn-band">
        <Countdown
          target={countdown.target}
          label={countdown.label}
          dateText={event ? `${event.dayLabel}, ${event.timeLabel.split(" – ")[0]}` : undefined}
        />
      </div>
    </section>
  );
}

function Events({ model }: { model: KnitModel }) {
  return (
    <section className="kn-section">
      <Heading>{COPY.eventsHeading}</Heading>
      <ol className="mt-10 flex flex-col gap-11">
        {model.events.map((event) => (
          <li key={event.id} className="kn-event">
            <p className="kn-date" aria-label={event.dayLabel}>
              <span className="kn-display kn-date-day">{event.date.day}</span>
              <span className="text-[0.95rem] leading-tight text-(--kn-ink-soft)">
                {event.date.monthShort}
                <br />
                {event.date.weekdayShort}
              </span>
            </p>
            <div className="min-w-0">
              <h3 className="kn-display kn-event-name">{event.name}</h3>
              <p className="mt-1 font-semibold text-(--kn-accent)">{event.timeLabel}</p>
              {event.venueName || event.address ? (
                <div className="mt-3">
                  {event.venueName ? <p className="text-[1.06rem] font-semibold leading-snug">{event.venueName}</p> : null}
                  {event.address ? <p className="mt-0.5 leading-snug text-(--kn-ink-soft)">{event.address}</p> : null}
                </div>
              ) : null}
              {event.dressCode ? (
                <p className="mt-3 leading-snug text-(--kn-ink-soft)">
                  <span className="font-semibold text-(--kn-ink)">{COPY.dressCode}:</span> {event.dressCode}
                </p>
              ) : null}
              {event.notes ? <p className="mt-2 leading-snug text-(--kn-ink-soft)">{event.notes}</p> : null}
              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
                {event.directionsUrl ? (
                  <a className="kn-link" href={event.directionsUrl} target="_blank" rel="noopener noreferrer">
                    {COPY.directions}
                  </a>
                ) : null}
                <a className="kn-link" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">
                  {COPY.calendar}
                </a>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Story({ model }: { model: KnitModel }) {
  return (
    <section className="kn-section">
      <Heading>{COPY.storyHeading}</Heading>
      <ol className="mt-10 flex flex-col gap-11">
        {model.story.map((moment, i) => (
          <li key={`${moment.title}-${i}`}>
            {moment.date ? <p className="font-semibold text-(--kn-accent)">{moment.date}</p> : null}
            <h3 className="kn-display kn-event-name">{moment.title}</h3>
            {moment.text ? <p className="mt-2 max-w-[38ch] leading-relaxed text-(--kn-ink-soft)">{moment.text}</p> : null}
            {moment.photo ? (
              <figure className="kn-photo mt-5 aspect-[4/3]">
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

function Gallery({ model }: { model: KnitModel }) {
  const count = model.tiles.length;
  return (
    <section className="kn-section">
      <Heading>{COPY.galleryHeading}</Heading>
      <ul className="kn-gallery mt-10">
        {model.tiles.map((tile, i) => (
          <li key={`${tile.src}-${i}`} className={`kn-photo ${tile.span === "full" ? "kn-tile-full" : "kn-tile-half"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={tile.src} alt={`Photo ${i + 1} of ${count}, ${model.displayNames}`} loading="lazy" decoding="async" />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Rsvp({ model, preview }: { model: KnitModel; preview: boolean }) {
  const open = model.rsvp.open || preview;
  return (
    <section className="kn-section" id="rsvp">
      <Heading>{COPY.rsvpHeading}</Heading>
      {model.rsvp.note ? <p className="mt-6 max-w-[36ch] text-[1.08rem] leading-relaxed text-(--kn-ink-soft)">{model.rsvp.note}</p> : null}
      {model.rsvp.deadlineLabel && open ? (
        <p className="mt-2 font-semibold text-(--kn-accent)">
          {COPY.rsvpDeadlinePrefix} {model.rsvp.deadlineLabel}
        </p>
      ) : null}
      <div className="mt-9 max-w-[26rem]">
        {open ? <KnitRsvp slug={model.slug} preview={preview} /> : <p className="text-[1.08rem] text-(--kn-ink-soft)">{COPY.rsvpClosed}</p>}
      </div>
    </section>
  );
}

function Compliments({ model }: { model: KnitModel }) {
  const { title, names } = model.compliments;
  return (
    <section className="kn-section">
      <Heading>{title}</Heading>
      <ul className={`mt-8 ${names.length > 4 ? "sm:columns-2 sm:gap-x-10" : ""}`}>
        {names.map((name, i) => (
          <li key={`${name}-${i}`} className="kn-display break-inside-avoid pb-4 text-[1.3rem] leading-snug">
            {name}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Contacts({ model }: { model: KnitModel }) {
  return (
    <section className="kn-section">
      <Heading>{COPY.contactsHeading}</Heading>
      <ul className="mt-8 flex flex-col gap-7">
        {model.contacts.map((contact, i) => (
          <li key={`${contact.phone}-${i}`}>
            <p className="kn-display text-[1.35rem] leading-tight">{contact.name}</p>
            {contact.label ? <p className="text-(--kn-ink-soft)">{contact.label}</p> : null}
            <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
              <a className="kn-link" href={contact.tel}>
                {COPY.call}
              </a>
              {contact.whatsapp ? (
                <a className="kn-link" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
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

/** Two balls of wool, the sweater's two colours, and the sign-off. */
function Closing({ model }: { model: KnitModel }) {
  return (
    <section className="kn-closing">
      <svg viewBox="0 0 120 70" className="kn-closing-balls" aria-hidden="true" focusable="false">
        <Ball cx={76} cy={44} r={22} wool="m" />
        <Ball cx={46} cy={38} r={30} wool="w" />
      </svg>
      <p className="kn-display mt-6 text-[clamp(1.8rem,8vw,2.4rem)] leading-tight">{COPY.closing}</p>
      <p className="mt-3 text-(--kn-ink-soft)">
        {COPY.closingSignoff}, {model.displayNames}
      </p>
    </section>
  );
}
