import type { CSSProperties, ReactNode } from "react";
import type { TemplateProps } from "../kit/types";
import { COPY, paletteVars, TIMING } from "./config";
import { Countdown } from "./countdown";
import { displayFont, textFont } from "./fonts";
import { langOf, toValaikappuModel, type ValaikappuModel } from "./model";
import { MotionRoot } from "./motion-root";
import { ValaikappuRsvp } from "./rsvp";
import { BangleStack, BangleStage, OpenButton } from "./stage";
import "./valaikappu.css";

/**
 * Valaikappu — a bangle ceremony for the mother-to-be (valaikappu, seemantham,
 * godh bharai, dohale jevan). See DESIGN.md. All content comes from the site
 * (model.ts); palettes, copy and timing from config.ts; the bangle stack and
 * its stage from stage.tsx.
 */
export function ValaikappuBabyShower({ site, preview = false, skipIntro = false }: TemplateProps) {
  const model = toValaikappuModel(site);
  const showHero = model.show("hero");

  return (
    <BangleStage
      gate={showHero && !skipIntro}
      className={`vk-root ${displayFont.variable} ${textFont.variable}`}
      style={paletteVars(model.colours) as CSSProperties}
    >
      <MotionRoot>
        {showHero ? <Hero model={model} /> : null}

        <div className="vk-col">
          {showHero && model.cover ? (
            <figure className="vk-photo vk-cover">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={model.cover} alt={model.displayNames} decoding="async" fetchPriority="high" />
            </figure>
          ) : null}
          {model.show("hosts") || model.show("message") ? <Family model={model} /> : null}
        </div>
        {model.show("countdown") && model.countdown ? <CountdownBand model={model} /> : null}
        <div className="vk-col">
          {model.show("events") && model.events.length > 0 ? <Events model={model} /> : null}
          {model.show("story") && model.story.length > 0 ? <Story model={model} /> : null}
          {model.show("gallery") && model.tiles.length > 0 ? <Gallery model={model} /> : null}
          {model.show("rsvp") && model.rsvp.enabled ? <Rsvp model={model} preview={preview} /> : null}
          {model.show("compliments") && model.compliments.names.length > 0 ? <Compliments model={model} /> : null}
          {model.show("contacts") && model.contacts.length > 0 ? <Contacts model={model} /> : null}
          <Closing model={model} />
          <footer className="pb-10 pt-2 text-center">
            {/* The platform's own site — on a guest's subdomain, "/" would be this invitation. */}
            <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.in"} className="vk-made">
              {COPY.madeWith}
            </a>
          </footer>
        </div>
      </MotionRoot>
    </BangleStage>
  );
}

/* ------------------------------------------------------------------ pieces */

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

function Heading({ children, lang }: { children: ReactNode; lang?: string }) {
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <h2 className="vk-display vk-h2" lang={lang}>
        {children}
      </h2>
      <span className="vk-band" aria-hidden="true" />
    </div>
  );
}

function Hero({ model }: { model: ValaikappuModel }) {
  const [first, second] = model.names;
  const after = TIMING.after;

  return (
    <header className="vk-hero">
      <div className="vk-hero-grid">
        {model.invocation ? (
          <p className="vk-invocation" lang={langOf(model.invocation)}>
            {model.invocation}
          </p>
        ) : null}
        <div className="vk-hero-stack">
          <BangleStack />
        </div>

        <div className="vk-hero-words">
          <p className="vk-blessing">{COPY.blessing}</p>
          <div className="vk-reveal">
            <h1
              className="vk-display vk-names vk-after"
              data-vk-names
              tabIndex={-1}
              lang={langOf(model.names.join(" "))}
              style={{ ...delay(TIMING.names), "--len": model.longestWord } as CSSProperties}
            >
              {second ? (
                <>
                  <span className="vk-name">{first}</span>
                  <span className="vk-amp" aria-hidden="true">
                    &amp;
                  </span>
                  <span className="sr-only"> {COPY.and} </span>
                  <span className="vk-name">{second}</span>
                </>
              ) : (
                <span className="vk-name">{first}</span>
              )}
            </h1>
            {model.subtitle ? (
              <p className="vk-after vk-subtitle" style={delay(after[0])} lang={langOf(model.subtitle)}>
                {model.subtitle}
              </p>
            ) : null}
            {model.dateRange ? (
              <p className="vk-after vk-display vk-hero-date" style={delay(after[1])}>
                {model.dateRange}
              </p>
            ) : null}
            {model.placeLine ? (
              <p className="vk-after mt-1 text-[1.08rem] text-(--vk-ink-soft)" style={delay(after[2])}>
                {model.placeLine}
              </p>
            ) : null}
            <OpenButton label={COPY.open} ariaLabel={COPY.openLabel} />
          </div>
        </div>
      </div>
    </header>
  );
}

function Family({ model }: { model: ValaikappuModel }) {
  const families = model.show("hosts") ? model.family : [];
  const message = model.show("message") ? model.message : undefined;
  if (families.length === 0 && !message) return null;

  return (
    <section className="vk-section vk-centre">
      {message ? (
        <p className="vk-message" lang={langOf(message)}>
          {message}
        </p>
      ) : null}
      {families.length > 0 ? (
        <div className={message ? "mt-14" : ""}>
          <Heading>{COPY.familiesHeading}</Heading>
          <ul className="mt-8 flex flex-col items-center gap-6">
            {families.map((family, i) => (
              <li key={`${family.name}-${i}`} className="flex flex-col items-center gap-0.5">
                <p className="vk-display text-[1.4rem] leading-[1.25]" lang={langOf(family.name)}>
                  {family.name}
                </p>
                {family.role ? <p className="text-[1rem] text-(--vk-ink-soft)">{family.role}</p> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

function CountdownBand({ model }: { model: ValaikappuModel }) {
  const countdown = model.countdown!;
  const event = model.events.find((e) => e.startsAt === countdown.target);
  return (
    <section className="vk-count-band">
      <Countdown target={countdown.target} label={countdown.label} dateText={event ? `${event.dayLabel}, ${event.timeLabel.split(" – ")[0]}` : undefined} />
    </section>
  );
}

function Events({ model }: { model: ValaikappuModel }) {
  return (
    <section className="vk-section">
      <Heading>{COPY.eventsHeading}</Heading>
      <ol className="mt-11 flex flex-col gap-10">
        {model.events.map((event) => (
          <li key={event.id} className="vk-event">
            <p className="text-[1rem] text-(--vk-ink-soft)">{event.dayLabel}</p>
            <h3 className="vk-display vk-event-name" lang={langOf(event.name)}>
              {event.name}
            </h3>
            <p className="mt-1 text-[1.06rem] font-semibold text-(--vk-accent)">{event.timeLabel}</p>
            {event.venueName || event.address ? (
              <div className="mt-4">
                {event.venueName ? <p className="text-[1.08rem] font-semibold leading-snug">{event.venueName}</p> : null}
                {event.address ? <p className="mt-0.5 leading-snug text-(--vk-ink-soft)">{event.address}</p> : null}
              </div>
            ) : null}
            {event.dressCode ? (
              <p className="mt-3 leading-snug text-(--vk-ink-soft)">
                <span className="font-semibold text-(--vk-ink)">{COPY.dressCode}:</span> {event.dressCode}
              </p>
            ) : null}
            {event.notes ? <p className="mt-2 leading-snug text-(--vk-ink-soft)">{event.notes}</p> : null}
            <div className="mt-5 flex flex-wrap gap-3">
              {event.directionsUrl ? (
                <a className="vk-btn" href={event.directionsUrl} target="_blank" rel="noopener noreferrer">
                  {COPY.directions}
                </a>
              ) : null}
              <a className="vk-btn" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">
                {COPY.calendar}
              </a>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Story({ model }: { model: ValaikappuModel }) {
  return (
    <section className="vk-section">
      <Heading>{COPY.storyHeading}</Heading>
      <ol className="mt-11 flex flex-col gap-11">
        {model.story.map((moment, i) => (
          <li key={`${moment.title}-${i}`} className="vk-event">
            {moment.date ? <p className="text-[1rem] font-semibold text-(--vk-accent)">{moment.date}</p> : null}
            <h3 className="vk-display vk-event-name" lang={langOf(moment.title)}>
              {moment.title}
            </h3>
            {moment.text ? <p className="mt-2 max-w-[36ch] leading-relaxed text-(--vk-ink-soft)">{moment.text}</p> : null}
            {moment.photo ? (
              <figure className="vk-photo vk-story-photo mt-5">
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

function Gallery({ model }: { model: ValaikappuModel }) {
  const count = model.tiles.length;
  return (
    <section className="vk-section">
      <Heading>{COPY.galleryHeading}</Heading>
      <ul className="vk-gallery mt-10">
        {model.tiles.map((tile, i) => (
          <li key={`${tile.src}-${i}`} className={`vk-photo ${tile.span === "full" ? "vk-tile-full" : "vk-tile-half"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={tile.src} alt={`Photo ${i + 1} of ${count}, ${model.displayNames}`} loading="lazy" decoding="async" />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Rsvp({ model, preview }: { model: ValaikappuModel; preview: boolean }) {
  const open = model.rsvp.open || preview;
  return (
    <section className="vk-section" id="rsvp">
      <Heading>{COPY.rsvpHeading}</Heading>
      <div className="mx-auto mt-8 max-w-[26rem]">
        {model.rsvp.note ? <p className="text-[1.08rem] leading-relaxed text-(--vk-ink-soft)">{model.rsvp.note}</p> : null}
        {model.rsvp.deadlineLabel && open ? (
          <p className="mt-2 font-semibold text-(--vk-accent)">
            {COPY.rsvpDeadlinePrefix} {model.rsvp.deadlineLabel}
          </p>
        ) : null}
        <div className="mt-8">
          {open ? <ValaikappuRsvp slug={model.slug} preview={preview} /> : <p className="text-center text-[1.08rem] text-(--vk-ink-soft)">{COPY.rsvpClosed}</p>}
        </div>
      </div>
    </section>
  );
}

function Compliments({ model }: { model: ValaikappuModel }) {
  const { title, names } = model.compliments;
  return (
    <section className="vk-section vk-centre">
      <Heading lang={langOf(title)}>{title}</Heading>
      <ul className="mt-8 flex flex-col items-center gap-4">
        {names.map((name, i) => (
          <li key={`${name}-${i}`} className="vk-display max-w-[30ch] text-[1.25rem] leading-snug" lang={langOf(name)}>
            {name}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Contacts({ model }: { model: ValaikappuModel }) {
  return (
    <section className="vk-section vk-centre">
      <Heading>{COPY.contactsHeading}</Heading>
      <ul className="mt-8 flex flex-col items-center gap-8">
        {model.contacts.map((contact, i) => (
          <li key={`${contact.phone}-${i}`} className="flex flex-col items-center">
            <p className="vk-display text-[1.35rem] leading-tight" lang={langOf(contact.name)}>
              {contact.name}
            </p>
            {contact.label ? <p className="text-(--vk-ink-soft)">{contact.label}</p> : null}
            <div className="mt-3 flex flex-wrap justify-center gap-3">
              <a className="vk-btn" href={contact.tel}>
                {COPY.call}
              </a>
              {contact.whatsapp ? (
                <a className="vk-btn" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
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

/** The page ends where it began: the finished stack, small and still. */
function Closing({ model }: { model: ValaikappuModel }) {
  return (
    <section className="vk-section vk-centre vk-closing">
      <BangleStack still className="vk-closing-stack" />
      <p className="vk-display mt-6 text-[clamp(1.7rem,7vw,2.2rem)] leading-tight">{COPY.closing}</p>
      <p className="mt-2 text-[1.1rem] text-(--vk-ink-soft)">{COPY.closingLine}</p>
      <p className="mt-6 text-[1.05rem]" lang={langOf(model.displayNames)}>
        {COPY.closingSignoff}, {model.displayNames}
      </p>
    </section>
  );
}
