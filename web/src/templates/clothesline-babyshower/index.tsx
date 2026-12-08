import type { CSSProperties, ReactNode } from "react";
import type { TemplateProps } from "../kit/types";
import { COPY, paletteVars } from "./config";
import { Countdown } from "./countdown";
import { displayFont, textFont } from "./fonts";
import { Peg } from "./garments";
import { Clothesline } from "./line";
import { toAanganModel, type AanganModel } from "./model";
import { MotionRoot } from "./motion-root";
import { AanganRsvp } from "./rsvp";
import "./clothesline.css";

/**
 * Aangan — a baby shower invitation on a sunlit terrace: little clothes are
 * pegged onto a line with the parents' names printed across them. See
 * DESIGN.md. All content comes from the site (model.ts); palettes and copy
 * from config.ts; the drawings from garments.tsx; the moving part is line.tsx.
 */
export function ClotheslineBabyShower({ site, preview = false, skipIntro = false }: TemplateProps) {
  const model = toAanganModel(site);
  const showHero = model.show("hero");

  return (
    <div className={`cl-root ${displayFont.variable} ${textFont.variable}`} style={paletteVars(model.colours) as CSSProperties}>
      <MotionRoot>
        {showHero ? (
          <Clothesline
            gate={!skipIntro}
            lines={model.lines}
            colours={model.colours}
            displayNames={model.displayNames}
            invocation={model.invocation}
            invocationLang={langOf(model.invocation)}
            subtitle={model.subtitle}
            dateRange={model.dateRange}
            weekday={model.weekday}
            placeLine={model.placeLine}
          />
        ) : (
          <h1 className="cl-display cl-col cl-plain-title">{model.displayNames}</h1>
        )}

        <div className="cl-col">
          {showHero && model.cover ? <Cover src={model.cover} alt={model.displayNames} /> : null}
          {model.show("hosts") || model.show("message") ? <Families model={model} /> : null}
          {model.show("countdown") && model.countdown ? <CountdownSection model={model} /> : null}
          {model.show("events") && model.events.length > 0 ? <Events model={model} /> : null}
          {model.show("story") && model.story.length > 0 ? <Story model={model} /> : null}
          {model.show("gallery") && model.tiles.length > 0 ? <Gallery model={model} /> : null}
          {model.show("rsvp") && model.rsvp.enabled ? <Rsvp model={model} preview={preview} /> : null}
          {model.show("compliments") && model.compliments.names.length > 0 ? <Compliments model={model} /> : null}
          {model.show("contacts") && model.contacts.length > 0 ? <Contacts model={model} /> : null}
          <Closing model={model} />
          <footer className="pb-10 pt-4">
            {/* The platform's own site — on a guest's subdomain, "/" would be this invitation. */}
            <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.in"} className="cl-made">
              {COPY.madeWith}
            </a>
          </footer>
        </div>
      </MotionRoot>
    </div>
  );
}

/* ------------------------------------------------------------------ pieces */

/** BCP-47 tag for text that is not in Latin script. */
function langOf(text: string | undefined): string | undefined {
  if (!text) return undefined;
  if (/[ऀ-ॿ]/.test(text)) return "hi";
  if (/[઀-૿]/.test(text)) return "gu";
  if (/[஀-௿]/.test(text)) return "ta";
  if (/[ഀ-ൿ]/.test(text)) return "ml";
  if (/[ঀ-৿]/.test(text)) return "bn";
  return undefined;
}

function Heading({ children, lang }: { children: ReactNode; lang?: string }) {
  return (
    <h2 className="cl-display cl-h2" lang={lang}>
      {children}
    </h2>
  );
}

/** A length of twine across the column with pegs on it — what the cover photo and the event tags hang from. */
function Twine({ pegs }: { pegs: number[] }) {
  return (
    <>
      <span className="cl-twine" aria-hidden="true" />
      {pegs.map((left) => (
        <span key={left} className="cl-twine-peg" style={{ left: `${left}%` }} aria-hidden="true">
          <Peg />
        </span>
      ))}
    </>
  );
}

function Cover({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="cl-hung cl-cover-wrap">
      <Twine pegs={[14, 86]} />
      <figure className="cl-cover">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} decoding="async" fetchPriority="high" />
      </figure>
    </div>
  );
}

function Families({ model }: { model: AanganModel }) {
  const families = model.show("hosts") ? model.family : [];
  const message = model.show("message") ? model.message : undefined;
  if (families.length === 0 && !message) return null;

  return (
    <section className="cl-section">
      {message ? (
        <p className="cl-message" lang={langOf(message)}>
          {message}
        </p>
      ) : null}
      {families.length > 0 ? (
        <div className={message ? "mt-12" : ""}>
          <p className="text-[1.02rem] text-(--cl-accent)">{COPY.familiesHeading}</p>
          <ul className="mt-5 flex flex-col gap-5">
            {families.map((family, i) => (
              <li key={`${family.name}-${i}`}>
                <p className="cl-display text-[1.4rem] leading-snug" lang={langOf(family.name)}>
                  {family.name}
                </p>
                {family.role ? <p className="text-(--cl-ink-soft)">{family.role}</p> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

function CountdownSection({ model }: { model: AanganModel }) {
  const countdown = model.countdown!;
  const event = model.events.find((e) => e.startsAt === countdown.target);
  return (
    <section className="cl-section">
      <Countdown target={countdown.target} label={countdown.label} dateText={event ? `${event.dayLabel}, ${event.timeLabel.split(" – ")[0]}` : undefined} />
    </section>
  );
}

function Events({ model }: { model: AanganModel }) {
  return (
    <section className="cl-section">
      <Heading>{COPY.eventsHeading}</Heading>
      <ol className="mt-6 flex flex-col">
        {model.events.map((event, i) => (
          <li key={event.id} className="cl-hung cl-ev" style={{ "--tilt": `${i % 2 === 0 ? -0.8 : 0.7}deg` } as CSSProperties}>
            <Twine pegs={[50]} />
            <article className="cl-tag cl-ev-tag">
              <p className="text-[0.98rem] text-(--cl-tag-soft)">{event.dayLabel}</p>
              <h3 className="cl-display cl-ev-name" lang={langOf(event.name)}>
                {event.name}
              </h3>
              <p className="mt-1 text-[1.04rem] font-medium">{event.timeLabel}</p>
              {event.venueName || event.address ? (
                <div className="mt-4">
                  {event.venueName ? <p className="text-[1.06rem] leading-snug">{event.venueName}</p> : null}
                  {event.address ? <p className="mt-0.5 leading-snug text-(--cl-tag-soft)">{event.address}</p> : null}
                </div>
              ) : null}
              {event.dressCode ? (
                <p className="mt-3 leading-snug text-(--cl-tag-soft)">
                  <span className="text-(--cl-tag-ink)">{COPY.dressCode}:</span> {event.dressCode}
                </p>
              ) : null}
              {event.notes ? <p className="mt-2 leading-snug text-(--cl-tag-soft)">{event.notes}</p> : null}
              <div className="mt-4 flex flex-wrap gap-x-7">
                {event.directionsUrl ? (
                  <a className="cl-link" href={event.directionsUrl} target="_blank" rel="noopener noreferrer">
                    {COPY.directions}
                  </a>
                ) : null}
                <a className="cl-link" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">
                  {COPY.calendar}
                </a>
              </div>
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Story({ model }: { model: AanganModel }) {
  return (
    <section className="cl-section">
      <Heading>{COPY.storyHeading}</Heading>
      <ol className="cl-story mt-9 flex flex-col gap-10">
        {model.story.map((moment, i) => (
          <li key={`${moment.title}-${i}`} className="cl-moment">
            {moment.date ? <p className="text-[1rem] text-(--cl-accent)">{moment.date}</p> : null}
            <h3 className="cl-display cl-story-title">{moment.title}</h3>
            {moment.text ? <p className="mt-2 max-w-[36ch] leading-relaxed text-(--cl-ink-soft)">{moment.text}</p> : null}
            {moment.photo ? (
              <figure className="cl-story-photo mt-5">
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

function Gallery({ model }: { model: AanganModel }) {
  const count = model.tiles.length;
  return (
    <section className="cl-section">
      <Heading>{COPY.galleryHeading}</Heading>
      <ul className="cl-tiles mt-8">
        {model.tiles.map((tile, i) => (
          <li key={`${tile.src}-${i}`} className={tile.span === "full" ? "cl-tile-full" : "cl-tile-half"}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={tile.src} alt={`Photo ${i + 1} of ${count}, ${model.displayNames}`} loading="lazy" decoding="async" />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Rsvp({ model, preview }: { model: AanganModel; preview: boolean }) {
  const open = model.rsvp.open || preview;
  return (
    <section className="cl-section" id="rsvp">
      <Heading>{COPY.rsvpHeading}</Heading>
      {model.rsvp.note ? <p className="mt-5 max-w-[34ch] text-[1.08rem] leading-relaxed text-(--cl-ink-soft)">{model.rsvp.note}</p> : null}
      {model.rsvp.deadlineLabel && open ? (
        <p className="mt-2 text-(--cl-accent)">
          {COPY.rsvpDeadlinePrefix} {model.rsvp.deadlineLabel}
        </p>
      ) : null}
      <div className="mt-8 max-w-[26rem]">
        {open ? <AanganRsvp slug={model.slug} preview={preview} /> : <p className="text-[1.08rem] text-(--cl-ink-soft)">{COPY.rsvpClosed}</p>}
      </div>
    </section>
  );
}

function Compliments({ model }: { model: AanganModel }) {
  const { title, names } = model.compliments;
  return (
    <section className="cl-section">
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

function Contacts({ model }: { model: AanganModel }) {
  return (
    <section className="cl-section">
      <Heading>{COPY.contactsHeading}</Heading>
      <ul className="mt-7 flex flex-col gap-6">
        {model.contacts.map((contact, i) => (
          <li key={`${contact.phone}-${i}`}>
            <p className="cl-display text-[1.3rem] leading-tight" lang={langOf(contact.name)}>
              {contact.name}
            </p>
            {contact.label ? <p className="text-(--cl-ink-soft)">{contact.label}</p> : null}
            <div className="mt-1 flex flex-wrap gap-x-7">
              <a className="cl-link" href={contact.tel}>
                {COPY.call}
              </a>
              {contact.whatsapp ? (
                <a className="cl-link" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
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

/** One last peg on an empty length of twine — the line is waiting for the little one's own clothes. */
function Closing({ model }: { model: AanganModel }) {
  return (
    <section className="cl-closing">
      <div className="cl-hung cl-closing-line">
        <Twine pegs={[50]} />
      </div>
      <p className="cl-display mt-12 max-w-[22ch] text-[clamp(1.5rem,6.2vw,1.95rem)] leading-snug">{COPY.closing}</p>
      <p className="mt-5 text-(--cl-ink-soft)" lang={langOf(model.displayNames)}>
        {COPY.closingSignoff}, {model.displayNames}
      </p>
    </section>
  );
}
