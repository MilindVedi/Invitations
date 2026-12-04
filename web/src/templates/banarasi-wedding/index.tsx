import type { CSSProperties, ReactNode } from "react";
import type { KitEvent } from "../kit/model";
import type { TemplateProps } from "../kit/types";
import { COPY, paletteVars, TIMING } from "./config";
import { Countdown } from "./countdown";
import { displayFont, textFont } from "./fonts";
import { Loom } from "./loom";
import { toBanarasiModel, type BanarasiModel } from "./model";
import { MotionRoot } from "./motion-root";
import { Ashrafi, Buti, Konia, paletteTiles, WovenRule, ZariDefs } from "./ornaments";
import { BanarasiRsvp } from "./rsvp";
import "./banarasi.css";

/**
 * Banarasi — a North Indian wedding invitation on Banarasi silk brocade whose
 * weave makes itself. See DESIGN.md. All content comes from the site
 * (model.ts); palettes, copy and timing from config.ts.
 */
export function BanarasiWedding({ site, preview = false, skipIntro = false }: TemplateProps) {
  const model = toBanarasiModel(site);
  const rootStyle = { ...paletteVars(model.colours), ...paletteTiles(model.colours) } as CSSProperties;
  const showHero = model.show("hero");

  return (
    <div className={`bn-root ${displayFont.variable} ${textFont.variable}`} style={rootStyle}>
      <ZariDefs />
      <MotionRoot>
        {showHero ? (
          <Loom skipIntro={skipIntro}>
            <Hero model={model} />
          </Loom>
        ) : null}
        <div className="bn-saree">
          <div className="bn-body">
            {showHero && model.cover ? <Cover src={model.cover} alt={model.displayNames} /> : null}
            {model.show("hosts") || model.show("message") ? <Blessings model={model} /> : null}
            {model.show("countdown") && model.countdown ? <CountdownBand model={model} /> : null}
            {model.show("story") && model.story.length > 0 ? <Story model={model} /> : null}
            {model.show("events") && model.events.length > 0 ? <Events events={model.events} /> : null}
            {model.show("gallery") && model.tiles.length > 0 ? <Gallery model={model} /> : null}
            {model.show("rsvp") && model.rsvp.enabled ? <Rsvp model={model} preview={preview} /> : null}
            {model.show("compliments") && model.compliments.names.length > 0 ? <Compliments model={model} /> : null}
            {model.show("contacts") && model.contacts.length > 0 ? <Contacts model={model} /> : null}
            <Closing model={model} />
            <footer className="bn-footer">
              {/* The platform's own site — on a guest's subdomain, "/" would be this invitation. */}
              <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.in"} className="bn-made">
                {COPY.madeWith}
              </a>
            </footer>
          </div>
        </div>
      </MotionRoot>
    </div>
  );
}

/* ------------------------------------------------------------------ pieces */

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

function Heading({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <h2 className="bn-display bn-h2">{children}</h2>
      <WovenRule />
    </div>
  );
}

function Hero({ model }: { model: BanarasiModel }) {
  const [first, second] = model.names;
  const nameStyle = { "--len": model.longestWord } as CSSProperties;
  const [b0, b1, b2] = TIMING.beats;

  return (
    <header className="bn-hero">
      {model.invocation ? (
        <p className="bn-invocation bn-fade" lang={model.invocationLang} style={delay(TIMING.invocation)}>
          {model.invocation}
        </p>
      ) : null}
      <h1 className="bn-names" style={nameStyle}>
        <span className="bn-zari bn-zari-in bn-name" style={delay(TIMING.firstName)}>
          {first}
        </span>
        {second ? (
          <>
            <span className="bn-and bn-rise" style={delay(TIMING.ornament)} aria-hidden="true">
              <Ashrafi size={46} />
            </span>
            <span className="sr-only"> {COPY.and} </span>
            <span className="bn-zari bn-zari-in bn-name" style={delay(TIMING.secondName)}>
              {second}
            </span>
          </>
        ) : null}
      </h1>
      {model.subtitle ? (
        <p className="bn-subtitle bn-rise" style={delay(b0)}>
          {model.subtitle}
        </p>
      ) : null}
      {model.dateRange ? (
        <p className="bn-display bn-rise bn-hero-date" style={delay(b1)}>
          {model.dateRange}
        </p>
      ) : null}
      {model.placeLine ? (
        <p className="bn-rise bn-hero-place" style={delay(b2)}>
          {model.placeLine}
        </p>
      ) : null}
    </header>
  );
}

function Cover({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="bn-section pb-0">
      <figure className="bn-frame bn-cover">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} decoding="async" className="h-full w-full object-cover" />
      </figure>
    </div>
  );
}

function Blessings({ model }: { model: BanarasiModel }) {
  const families = model.show("hosts") ? model.family : [];
  const message = model.show("message") ? model.message : undefined;
  if (families.length === 0 && !message) return null;

  return (
    <section className="bn-section bn-centre">
      {families.length > 0 ? (
        <>
          <p className="text-[1.12rem] text-(--bn-zari)">{COPY.familiesHeading}</p>
          <ul className="mt-7 flex flex-col items-center gap-5">
            {families.map((family, i) => (
              <li key={`${family.name}-${i}`} className="flex flex-col items-center gap-1">
                {i > 0 ? <Buti kind="phool" size={18} className="mb-4" /> : null}
                <p className="bn-display text-[1.45rem] leading-[1.25] text-(--bn-ink)">{family.name}</p>
                {family.role ? <p className="text-[1.05rem] text-(--bn-ink-soft)">{family.role}</p> : null}
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {message ? <p className={`bn-message ${families.length ? "mt-12" : ""}`}>{message}</p> : null}
    </section>
  );
}

function CountdownBand({ model }: { model: BanarasiModel }) {
  const countdown = model.countdown!;
  const event = model.events.find((e) => e.startsAt === countdown.target);
  return (
    <section className="bn-band">
      <div className="bn-band-butis" aria-hidden="true" />
      <Countdown
        target={countdown.target}
        label={countdown.label}
        dateText={event ? `${event.dayLabel}, ${event.timeLabel.split(" – ")[0]}` : undefined}
      />
    </section>
  );
}

function Story({ model }: { model: BanarasiModel }) {
  return (
    <section className="bn-section">
      <Heading>{COPY.storyHeading}</Heading>
      <ol className="mt-10 flex flex-col items-center gap-12 text-center">
        {model.story.map((moment, i) => (
          <li key={`${moment.title}-${i}`} className="flex flex-col items-center">
            {i > 0 ? <Buti kind="keri" size={18} className="mb-10" /> : null}
            {moment.date ? <p className="text-[1.05rem] text-(--bn-zari)">{moment.date}</p> : null}
            <h3 className="bn-display mt-1 text-[1.6rem] leading-[1.2] text-(--bn-ink)">{moment.title}</h3>
            {moment.text ? <p className="mt-2 max-w-[34ch] text-[1.12rem] leading-[1.6] text-(--bn-ink-soft)">{moment.text}</p> : null}
            {moment.photo ? (
              <figure className="bn-frame bn-story-photo mt-6">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={moment.photo} alt={moment.title} loading="lazy" decoding="async" className="h-full w-full object-cover" />
              </figure>
            ) : null}
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Each ceremony is a page of the wedding card: a woven frame, konia in its corners, set centred. */
function Events({ events }: { events: KitEvent[] }) {
  return (
    <section className="bn-section">
      <Heading>{COPY.eventsHeading}</Heading>
      <div className={`bn-pages mt-10 ${events.length === 1 ? "bn-pages-one" : ""}`}>
        {events.map((event) => (
          <article key={event.id} className="bn-page">
            <Konia corner="tl" size={44} ground="var(--bn-silk-deep)" className="bn-page-konia bn-page-konia-tl" />
            <Konia corner="tr" size={44} ground="var(--bn-silk-deep)" className="bn-page-konia bn-page-konia-tr" />
            <Konia corner="bl" size={44} ground="var(--bn-silk-deep)" className="bn-page-konia bn-page-konia-bl" />
            <Konia corner="br" size={44} ground="var(--bn-silk-deep)" className="bn-page-konia bn-page-konia-br" />
            <h3 className="bn-display bn-page-title">{event.name}</h3>
            <p className="mt-4 text-[1.05rem] leading-none text-(--bn-ink-soft)">{event.date.weekday}</p>
            <p className="bn-display mt-2 text-[1.45rem] leading-tight text-(--bn-zari)">
              {event.date.day} {event.date.month} {event.date.year}
            </p>
            <p className="mt-1 text-[1.1rem] text-(--bn-ink)">{event.timeLabel}</p>
            {event.venueName || event.address ? (
              <div className="mt-5 flex flex-col items-center">
                <Buti kind="phool" size={14} ground="var(--bn-silk-deep)" className="mb-4" />
                {event.venueName ? <p className="text-[1.15rem] font-medium leading-snug text-(--bn-ink)">{event.venueName}</p> : null}
                {event.address ? <p className="mt-0.5 max-w-[28ch] text-[1.05rem] leading-snug text-(--bn-ink-soft)">{event.address}</p> : null}
              </div>
            ) : null}
            {event.dressCode ? (
              <p className="mt-4 max-w-[30ch] text-[1.05rem] leading-snug text-(--bn-ink-soft)">
                <span className="text-(--bn-ink)">{COPY.dressCode}:</span> {event.dressCode}
              </p>
            ) : null}
            {event.notes ? <p className="mt-2 max-w-[30ch] text-[1.05rem] leading-snug text-(--bn-ink-soft)">{event.notes}</p> : null}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {event.directionsUrl ? (
                <a className="bn-btn" href={event.directionsUrl} target="_blank" rel="noopener noreferrer">
                  {COPY.directions}
                </a>
              ) : null}
              <a className="bn-btn" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">
                {COPY.calendar}
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Gallery({ model }: { model: BanarasiModel }) {
  const count = model.tiles.length;
  return (
    <section className="bn-section">
      <Heading>{COPY.galleryHeading}</Heading>
      <ul className="bn-gallery mt-10">
        {model.tiles.map((tile, i) => (
          <li key={`${tile.src}-${i}`} className={`bn-frame ${tile.span === "full" ? "bn-tile-full" : "bn-tile-half"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={tile.src}
              alt={`Photo ${i + 1} of ${count}, ${model.displayNames}`}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Rsvp({ model, preview }: { model: BanarasiModel; preview: boolean }) {
  const open = model.rsvp.open || preview;
  return (
    <section className="bn-section bn-centre" id="rsvp">
      <Heading>{COPY.rsvpHeading}</Heading>
      {model.rsvp.note ? <p className="mt-6 max-w-[34ch] text-[1.12rem] leading-relaxed text-(--bn-ink-soft)">{model.rsvp.note}</p> : null}
      {model.rsvp.deadlineLabel && open ? (
        <p className="mt-3 text-[1.1rem] text-(--bn-zari)">
          {COPY.rsvpDeadlinePrefix} {model.rsvp.deadlineLabel}
        </p>
      ) : null}
      <div className="mt-9 w-full max-w-[26rem]">
        {open ? <BanarasiRsvp slug={model.slug} preview={preview} /> : <p className="text-[1.12rem] text-(--bn-ink-soft)">{COPY.rsvpClosed}</p>}
      </div>
    </section>
  );
}

function Compliments({ model }: { model: BanarasiModel }) {
  const { title, names } = model.compliments;
  return (
    <section className="bn-section bn-centre">
      <Heading>{title}</Heading>
      <ul className="mt-8 flex flex-col items-center gap-4">
        {names.map((name, i) => (
          <li key={`${name}-${i}`} className="bn-display max-w-[30ch] text-[1.3rem] leading-snug text-(--bn-ink)">
            {name}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Contacts({ model }: { model: BanarasiModel }) {
  return (
    <section className="bn-section bn-centre">
      <Heading>{COPY.contactsHeading}</Heading>
      <ul className="mt-8 flex flex-col items-center gap-8">
        {model.contacts.map((contact) => (
          <li key={`${contact.name}-${contact.phone}`} className="flex flex-col items-center gap-3">
            <div>
              <p className="bn-display text-[1.35rem] leading-tight text-(--bn-ink)">{contact.name}</p>
              {contact.label ? <p className="text-[1.05rem] text-(--bn-ink-soft)">{contact.label}</p> : null}
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <a className="bn-btn" href={contact.tel}>
                {COPY.call}
              </a>
              {contact.whatsapp ? (
                <a className="bn-btn" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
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

function Closing({ model }: { model: BanarasiModel }) {
  return (
    <section className="bn-section bn-centre bn-closing">
      <Ashrafi size={104} />
      <p lang="hi" className="bn-zari mt-6 text-[clamp(2.6rem,12vw,3.4rem)] leading-[1.3]">
        {COPY.closingHi}
      </p>
      <p className="mt-1 text-[1.2rem] text-(--bn-ink)">{COPY.closing}</p>
      <p className="mt-6 text-[1.1rem] text-(--bn-ink-soft)">
        {COPY.closingSignoff}, {model.displayNames}
      </p>
    </section>
  );
}
