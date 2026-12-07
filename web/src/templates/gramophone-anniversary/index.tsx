import type { CSSProperties, ReactNode } from "react";
import type { TemplateProps } from "../kit/types";
import { COPY, paletteVars, TIMING } from "./config";
import { Countdown } from "./countdown";
import { displayFont, textFont } from "./fonts";
import { toGramophoneModel, type GramophoneModel, type Track } from "./model";
import { MotionRoot } from "./motion-root";
import { NeedleToggle, OpenButton, Player } from "./player";
import { GramophoneRsvp } from "./rsvp";
import { CoverSleeve, Turntable } from "./turntable";
import "./gramophone.css";

/**
 * Gramophone — "our song": an anniversary invitation as an old Hindi
 * film-songs LP. The record comes out of its sleeve onto the turntable and
 * spins with the couple's names on its label; the rest of the page is the
 * album. See DESIGN.md. Content comes from the site (model.ts); palettes,
 * copy and timing from config.ts; the stage from player.tsx.
 */
export function GramophoneAnniversary({ site, preview = false, skipIntro = false }: TemplateProps) {
  const model = toGramophoneModel(site);
  const showHero = model.show("hero");
  const rootStyle = { ...paletteVars(model.colours), ...timingVars() } as CSSProperties;

  return (
    <Player gate={showHero && !skipIntro} className={`gm-root ${displayFont.variable} ${textFont.variable}`} style={rootStyle}>
      <MotionRoot>
        {showHero ? <Hero model={model} /> : null}

        <div className="gm-col">
          {showHero && model.cover ? <CoverSleeve src={model.cover} alt={model.displayNames} /> : null}
          {model.show("hosts") || model.show("message") ? <SleeveNote model={model} /> : null}
        </div>
        {model.show("countdown") && model.countdown ? <CountdownBand model={model} /> : null}
        <div className="gm-col">
          {model.show("story") && model.sides.length > 0 ? <TrackList model={model} /> : null}
          {model.show("events") && model.events.length > 0 ? <LinerNotes model={model} /> : null}
          {model.show("gallery") && model.gallery.length > 0 ? <Gatefold model={model} /> : null}
          {model.show("rsvp") && model.rsvp.enabled ? <Rsvp model={model} preview={preview} /> : null}
          {model.show("compliments") && model.compliments.names.length > 0 ? <Compliments model={model} /> : null}
          {model.show("contacts") && model.contacts.length > 0 ? <Contacts model={model} /> : null}
          <Closing model={model} />
        </div>
      </MotionRoot>
    </Player>
  );
}

/* ------------------------------------------------------------------ pieces */

function timingVars(): Record<string, string> {
  return {
    "--gm-slide": `${TIMING.slide}ms`,
    "--gm-settle-at": `${TIMING.settleAt}ms`,
    "--gm-arm-at": `${TIMING.armAt}ms`,
    "--gm-arm-swing": `${TIMING.armSwing}ms`,
    "--gm-drop-at": `${TIMING.dropAt}ms`,
    "--gm-spin-at": `${TIMING.spinAt}ms`,
  };
}

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/** Three sleeve stripes — the print's signature, under every heading. */
function Stripes({ className = "" }: { className?: string }) {
  return (
    <span className={`gm-stripes ${className}`} aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}

function Heading({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-3">
      <h2 className="gm-display gm-h2">{children}</h2>
      <Stripes />
      {sub ? <p className="mt-1 max-w-[36ch] text-[1.08rem] leading-relaxed text-(--gm-ink-soft)">{sub}</p> : null}
    </div>
  );
}

function Hero({ model }: { model: GramophoneModel }) {
  const [first, second] = model.names;
  const beats = TIMING.beats;
  return (
    <header className="gm-hero">
      {model.invocation ? (
        <p className="gm-invocation" lang={model.invocationLang}>
          {model.invocation}
        </p>
      ) : null}
      <div className="gm-hero-grid">
        <div className="gm-stage-wrap">
          <Turntable model={model} />
        </div>
        <div className="gm-hero-text">
          <OpenButton label={COPY.openLabel} />
          <h1 className="gm-names gm-beat" data-gm-names tabIndex={-1} style={{ ...delay(beats[0]), "--len": model.longestWord } as CSSProperties}>
            <span className="gm-name">{first}</span>
            {second ? (
              <>
                <span className="gm-and">
                  <span aria-hidden="true">&amp;</span>
                  <span className="sr-only">{COPY.and}</span>
                </span>
                <span className="gm-name">{second}</span>
              </>
            ) : null}
          </h1>
          {model.subtitle ? (
            <p className="gm-beat gm-subtitle" style={delay(beats[1])}>
              {model.subtitle}
            </p>
          ) : null}
          {model.yearsLine ? (
            <p className="gm-beat gm-display gm-years" style={delay(beats[1])}>
              {model.yearsLine}
            </p>
          ) : null}
          {model.dateRange || model.placeLine ? (
            <p className="gm-beat mt-4 text-[1.1rem] leading-snug text-(--gm-ink-soft)" style={delay(beats[2])}>
              {model.dateRange}
              {model.dateRange && model.placeLine ? <br /> : null}
              {model.placeLine}
            </p>
          ) : null}
          <div className="mt-6" style={delay(beats[2])}>
            <NeedleToggle up={COPY.needleUp} down={COPY.needleDown} />
          </div>
        </div>
      </div>
    </header>
  );
}

function SleeveNote({ model }: { model: GramophoneModel }) {
  const families = model.show("hosts") ? model.family : [];
  const message = model.show("message") ? model.message : undefined;
  if (families.length === 0 && !message) return null;
  return (
    <section className="gm-section">
      {message ? <p className="gm-note">{message}</p> : null}
      {families.length > 0 ? (
        <div className={message ? "mt-12" : ""}>
          <p className="text-[1.05rem] italic text-(--gm-accent)">{COPY.familiesHeading}</p>
          <ul className="gm-credits mt-4">
            {families.map((family, i) => (
              <li key={`${family.name}-${i}`}>
                {family.role ? <span className="gm-credit-role">{family.role}</span> : null}
                <span className="gm-credit-name">{family.name}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

function CountdownBand({ model }: { model: GramophoneModel }) {
  const countdown = model.countdown!;
  const event = model.events.find((e) => e.startsAt === countdown.target);
  return (
    <section className="gm-band">
      <div className="gm-col">
        <Countdown
          target={countdown.target}
          label={countdown.label}
          dateText={event ? `${event.dayLabel}, ${event.timeLabel.split(" – ")[0]}` : undefined}
        />
      </div>
    </section>
  );
}

function TrackList({ model }: { model: GramophoneModel }) {
  return (
    <section className="gm-section">
      <Heading>{COPY.storyHeading}</Heading>
      <div className="mt-10 flex flex-col gap-12">
        {model.sides.map((side) => (
          <div key={side.name}>
            {model.sides.length > 1 ? (
              <h3 className="gm-side">
                <span className="gm-side-disc" aria-hidden="true" />
                {side.name === "A" ? COPY.sideA : COPY.sideB}
              </h3>
            ) : null}
            <ol className="gm-tracks">
              {side.tracks.map((track, i) => (
                <TrackRow key={`${track.code}-${i}`} track={track} />
              ))}
            </ol>
          </div>
        ))}
      </div>
    </section>
  );
}

function TrackRow({ track }: { track: Track }) {
  return (
    <li className="gm-track">
      <span className="gm-track-code">{track.code}</span>
      <div className="min-w-0">
        <p className="gm-track-line">
          <span className="gm-track-title">{track.title}</span>
          {track.date ? (
            <>
              <span className="gm-leader" aria-hidden="true" />
              <span className="gm-track-date">{track.date}</span>
            </>
          ) : null}
        </p>
        {track.text ? <p className="mt-1.5 max-w-[38ch] text-[1.02rem] leading-[1.6] text-(--gm-ink-soft)">{track.text}</p> : null}
        {track.photo ? (
          <figure className="gm-track-photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={track.photo} alt={track.title} loading="lazy" decoding="async" />
          </figure>
        ) : null}
      </div>
    </li>
  );
}

function LinerNotes({ model }: { model: GramophoneModel }) {
  return (
    <section className="gm-section">
      <Heading sub={COPY.eventsSub}>{COPY.eventsHeading}</Heading>
      <div className="mt-10 flex flex-col">
        {model.events.map((event) => (
          <article key={event.id} className="gm-event">
            <h3 className="gm-display text-[clamp(1.6rem,7vw,1.95rem)] leading-[1.15] text-(--gm-ink)">{event.name}</h3>
            <dl className="gm-facts mt-4">
              <dt>Date</dt>
              <dd>{event.dayLabel}</dd>
              <dt>Time</dt>
              <dd>{event.timeLabel}</dd>
              {event.venueName || event.address ? (
                <>
                  <dt>Venue</dt>
                  <dd>
                    {event.venueName ? <span className="block font-semibold">{event.venueName}</span> : null}
                    {event.address ? <span className="block text-(--gm-ink-soft)">{event.address}</span> : null}
                  </dd>
                </>
              ) : null}
              {event.dressCode ? (
                <>
                  <dt>{COPY.dressCode}</dt>
                  <dd>{event.dressCode}</dd>
                </>
              ) : null}
            </dl>
            {event.notes ? <p className="mt-4 max-w-[38ch] text-[1.02rem] italic leading-relaxed text-(--gm-ink-soft)">{event.notes}</p> : null}
            <div className="mt-5 flex flex-wrap gap-3">
              {event.directionsUrl ? (
                <a className="gm-btn" href={event.directionsUrl} target="_blank" rel="noopener noreferrer">
                  {COPY.directions}
                </a>
              ) : null}
              <a className="gm-btn" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">
                {COPY.calendar}
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Gatefold({ model }: { model: GramophoneModel }) {
  const count = model.gallery.length;
  return (
    <section className="gm-section">
      <Heading>{COPY.galleryHeading}</Heading>
      <ul className="gm-gatefold mt-10">
        {model.gallery.map((src, i) => {
          const wide = i % 3 === 0 || (i === count - 1 && (i % 3 === 1));
          return (
            <li key={`${src}-${i}`} className={wide ? "gm-panel gm-panel-wide" : "gm-panel"}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={`Photo ${i + 1} of ${count}, ${model.displayNames}`} loading="lazy" decoding="async" />
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Rsvp({ model, preview }: { model: GramophoneModel; preview: boolean }) {
  const open = model.rsvp.open || preview;
  return (
    <section className="gm-section" id="rsvp">
      <Heading sub={open ? (model.rsvp.note ?? COPY.rsvpSub) : undefined}>{COPY.rsvpHeading}</Heading>
      <div className="gm-slip mt-9">
        <p className="gm-slip-head">
          <span>{COPY.rsvpSlip}</span>
          <span>No. {model.slipNumber}</span>
        </p>
        {model.rsvp.deadlineLabel && open ? (
          <p className="mb-6 text-[1rem] italic text-(--gm-slip-accent)">
            {COPY.rsvpDeadlinePrefix} {model.rsvp.deadlineLabel}
          </p>
        ) : null}
        {open ? <GramophoneRsvp slug={model.slug} preview={preview} /> : <p className="text-[1.1rem] leading-relaxed">{COPY.rsvpClosed}</p>}
      </div>
    </section>
  );
}

function Compliments({ model }: { model: GramophoneModel }) {
  const { title, names } = model.compliments;
  return (
    <section className="gm-section">
      <Heading>{title}</Heading>
      <ul className={`mt-8 ${names.length > 3 ? "sm:columns-2 sm:gap-x-10" : ""}`}>
        {names.map((name, i) => (
          <li key={`${name}-${i}`} className="break-inside-avoid pb-4 text-[1.2rem] leading-snug text-(--gm-ink)">
            {name}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Contacts({ model }: { model: GramophoneModel }) {
  return (
    <section className="gm-section">
      <Heading>{COPY.contactsHeading}</Heading>
      <ul className="mt-8 flex flex-col gap-7">
        {model.contacts.map((contact) => (
          <li key={`${contact.name}-${contact.phone}`} className="flex flex-col gap-3">
            <div>
              <p className="text-[1.3rem] font-semibold leading-tight text-(--gm-ink)">{contact.name}</p>
              {contact.label ? <p className="text-[1rem] italic text-(--gm-ink-soft)">{contact.label}</p> : null}
            </div>
            <div className="flex flex-wrap gap-3">
              <a className="gm-btn" href={contact.tel}>
                {COPY.call}
              </a>
              {contact.whatsapp ? (
                <a className="gm-btn" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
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

function Closing({ model }: { model: GramophoneModel }) {
  return (
    <footer className="gm-section gm-closing">
      <p className="gm-display gm-closing-line">{COPY.closing}</p>
      <p className="mt-5 text-[1.1rem] text-(--gm-ink-soft)">
        {COPY.closingSignoff}, {model.displayNames}
      </p>
      <div className="gm-colophon">
        <Stripes />
        <p>
          <span className="gm-display text-[1.05rem] not-italic text-(--gm-ink)">{COPY.labelCatalogue}</span> {COPY.sleeveBack}
        </p>
        {/* The platform's own site — on a guest's subdomain, "/" would be this invitation. */}
        <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.in"} className="gm-made">
          {COPY.madeWith}
        </a>
      </div>
    </footer>
  );
}
