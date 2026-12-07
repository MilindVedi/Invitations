import type { CSSProperties, ReactNode } from "react";
import type { TemplateProps } from "../kit/types";
import { COPY, paletteVars, SPRING, TIMING } from "./config";
import { Countdown } from "./countdown";
import { FlowerDefs, GarlandArt, Ladi } from "./flowers";
import { displayFont, textFont } from "./fonts";
import { langOf, toVarmalaModel, type VarmalaModel, type VarmalaName } from "./model";
import { MotionRoot } from "./motion-root";
import { VarmalaRsvp } from "./rsvp";
import { springEasing } from "./springs";
import { OpenButton, VarmalaStage } from "./stage";
import "./varmala.css";

/**
 * Varmala — an anniversary invitation for renewing the vows. Two fresh
 * garlands swing in from either side and settle round the couple's names.
 * See DESIGN.md. All content comes from the site (model.ts); palettes, copy
 * and springs from config.ts; the garlands from garland.ts and flowers.tsx.
 */

const TRAVEL = springEasing(SPRING.travel);
const SWING = springEasing(SPRING.swing);
const MOTION_VARS = {
  "--vm-travel-ease": TRAVEL.easing,
  "--vm-travel-ms": `${TRAVEL.ms}ms`,
  "--vm-swing-ease": SWING.easing,
  "--vm-swing-ms": `${SWING.ms}ms`,
  "--vm-stagger": `${TIMING.stagger}ms`,
};

export function VarmalaAnniversary({ site, preview = false, skipIntro = false }: TemplateProps) {
  const model = toVarmalaModel(site);
  const showHero = model.show("hero");
  const style = { ...paletteVars(model.colours), ...MOTION_VARS } as CSSProperties;

  return (
    <VarmalaStage gate={showHero && !skipIntro} className={`vm-root ${displayFont.variable} ${textFont.variable}`} style={style}>
      <FlowerDefs />
      <MotionRoot>
        {showHero ? <Hero model={model} /> : null}
        {showHero && model.cover ? (
          <figure className="vm-cover">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={model.cover} alt={model.displayNames} decoding="async" fetchPriority="high" />
          </figure>
        ) : null}
        {model.show("hosts") || model.show("message") ? <Blessings model={model} /> : null}
        {model.show("compliments") && model.compliments.names.length > 0 ? <Compliments model={model} /> : null}
        {model.show("countdown") && model.countdown ? <CountdownSection model={model} /> : null}
        {model.show("events") && model.events.length > 0 ? <Programme model={model} /> : null}
        {model.show("story") && model.story.length > 0 ? <Story model={model} /> : null}
        {model.show("gallery") && model.gallery.length > 0 ? <Gallery model={model} /> : null}
        {model.show("rsvp") && model.rsvp.enabled ? <Rsvp model={model} preview={preview} /> : null}
        {model.show("contacts") && model.contacts.length > 0 ? <Contacts model={model} /> : null}
        <Closing model={model} />
        <footer className="vm-col pb-10 pt-2 text-center">
          {/* The platform's own site — on a guest's subdomain, "/" would be this invitation. */}
          <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.in"} className="vm-made">
            {COPY.madeWith}
          </a>
        </footer>
      </MotionRoot>
    </VarmalaStage>
  );
}

/* ------------------------------------------------------------------ pieces */

function Heading({ children, stringing, lang }: { children: ReactNode; stringing: string; lang?: string }) {
  return (
    <div className="vm-heading">
      <Ladi stringing={stringing} count={7} className="vm-heading-ladi" />
      <h2 className="vm-display vm-h2" lang={lang}>
        {children}
      </h2>
    </div>
  );
}

/** One person: the name where the face would be, and the garland they were given. */
function Person({ name, from, delay }: { name: VarmalaName; from: "left" | "right"; delay: number }) {
  return (
    <span className="vm-person" style={{ "--vm-delay": `${delay}ms` } as CSSProperties}>
      <span className={`vm-travel vm-from-${from}`} aria-hidden="true">
        <span className="vm-swing">
          <GarlandArt layout={name.garland} className="vm-garland" />
        </span>
      </span>
      <span className="vm-name" lang={langOf(name.text)}>
        <span className="vm-name-text">{name.text}</span>
      </span>
    </span>
  );
}

function Hero({ model }: { model: VarmalaModel }) {
  const [first, second] = model.names;
  return (
    <header className="vm-hero">
      {model.invocation ? (
        <p className="vm-invocation" lang={model.invocationLang}>
          {model.invocation}
        </p>
      ) : null}
      {model.leadLine ? <p className="vm-display vm-lead">{model.leadLine}</p> : null}

      <h1
        className={`vm-names ${second ? "vm-pair" : "vm-solo"}`}
        data-vm-names
        tabIndex={-1}
        // Both names share one size — set by the longer — so neither person looks smaller than the other.
        style={{ "--len": Math.max(...model.names.map((n) => n.len)) } as CSSProperties}
      >
        {/* Each garland is held by the other person: the first name's comes in from the right, the second's from the left. */}
        <Person name={first} from="right" delay={0} />
        {second ? (
          <>
            <span className="vm-display vm-amp" aria-hidden="true">
              &amp;
            </span>
            <span className="sr-only"> {COPY.and} </span>
            <Person name={second} from="left" delay={TIMING.stagger} />
          </>
        ) : null}
      </h1>

      {model.subtitle ? <p className="vm-subtitle">{model.subtitle}</p> : null}
      {model.dateRange || model.placeLine ? (
        <div className="vm-hero-meta">
          {model.dateRange ? <p className="vm-display vm-hero-date">{model.dateRange}</p> : null}
          {model.placeLine ? <p className="text-(--vm-ink-soft)">{model.placeLine}</p> : null}
        </div>
      ) : null}
      <OpenButton label={COPY.open} />
    </header>
  );
}

function Blessings({ model }: { model: VarmalaModel }) {
  const hosts = model.show("hosts") ? model.family : [];
  const message = model.show("message") ? model.message : undefined;
  if (hosts.length === 0 && !message) return null;
  return (
    <section className="vm-col vm-section text-center">
      {message ? (
        <p className="vm-message" lang={langOf(message)}>
          {message}
        </p>
      ) : null}
      {hosts.length > 0 ? (
        <div className={message ? "mt-12" : ""}>
          <p className="text-(--vm-accent)">{COPY.hostsHeading}</p>
          <ul className="mt-4 flex flex-col items-center gap-4">
            {hosts.map((host, i) => (
              <li key={`${host.name}-${i}`}>
                <p className="vm-display text-[1.55rem] leading-snug" lang={langOf(host.name)}>
                  {host.name}
                </p>
                {host.role ? <p className="text-(--vm-ink-soft)">{host.role}</p> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

/** "With best compliments from" — on a family card this is the line everyone reads for their own name, so it is set large. */
function Compliments({ model }: { model: VarmalaModel }) {
  const { title, names } = model.compliments;
  return (
    <section className="vm-compliments">
      <div className="vm-col text-center">
        <Ladi stringing={model.colours.garlands[1]} count={11} className="vm-compliments-ladi" />
        <h2 className="vm-display vm-compliments-title" lang={langOf(title)}>
          {title}
        </h2>
        <ul className="vm-compliments-list">
          {names.map((name, i) => (
            <li key={`${name}-${i}`} className="vm-display" lang={langOf(name)}>
              {name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function CountdownSection({ model }: { model: VarmalaModel }) {
  const countdown = model.countdown!;
  const event = model.events.find((e) => e.startsAt === countdown.target);
  return (
    <section className="vm-col vm-section">
      <Countdown target={countdown.target} label={countdown.label} dateText={event ? `${event.dayLabel}, ${event.timeLabel.split(" – ")[0]}` : undefined} />
    </section>
  );
}

function ThreadFlower({ kind }: { kind: "m" | "r" | "b" }) {
  const id = kind === "m" ? "vm-f-genda" : kind === "r" ? "vm-f-gulab" : "vm-f-rajni";
  return (
    <svg viewBox="-10 -10 20 20" className="vm-knot" aria-hidden="true" focusable="false">
      <use href={`#${id}`} />
    </svg>
  );
}

/** The flower each moment on the thread gets — alternating the two garlands' main flowers. */
function knotKinds(model: VarmalaModel): ("m" | "r" | "b")[] {
  return model.colours.garlands.map((s) => (Array.from(s).find((ch) => ch !== "l") ?? "m") as "m" | "r" | "b");
}

function Programme({ model }: { model: VarmalaModel }) {
  const kinds = knotKinds(model);
  let n = 0;
  return (
    <section className="vm-col vm-section">
      <Heading stringing={model.colours.garlands[0]}>{COPY.eventsHeading}</Heading>
      <div className="mt-10 flex flex-col gap-10">
        {model.programme.map((day, d) => (
          <div key={day.label ?? d}>
            {day.label ? <p className="vm-day">{day.label}</p> : null}
            <ol className="vm-thread">
              {day.events.map((event) => {
                const [start, end] = event.timeLabel.split(" – ");
                const kind = kinds[n++ % kinds.length];
                return (
                  <li key={event.id} className="vm-item">
                    <p className="vm-time">
                      <span className="vm-display">{start}</span>
                      {end ? <span className="vm-time-end">to {end}</span> : null}
                    </p>
                    <div className="vm-item-body">
                      <ThreadFlower kind={kind} />
                      <h3 className="vm-display vm-item-title" lang={langOf(event.name)}>
                        {event.name}
                      </h3>
                      {event.venueName || event.address ? (
                        <div className="mt-2">
                          {event.venueName ? <p className="leading-snug">{event.venueName}</p> : null}
                          {event.address ? <p className="mt-0.5 leading-snug text-(--vm-ink-soft)">{event.address}</p> : null}
                        </div>
                      ) : null}
                      {event.dressCode ? (
                        <p className="mt-2.5 leading-snug text-(--vm-ink-soft)">
                          <span className="text-(--vm-ink)">{COPY.dressCode}:</span> {event.dressCode}
                        </p>
                      ) : null}
                      {event.notes ? <p className="mt-2 leading-snug text-(--vm-ink-soft)">{event.notes}</p> : null}
                      <div className="mt-4 flex flex-wrap gap-2.5">
                        {event.directionsUrl ? (
                          <a className="vm-btn" href={event.directionsUrl} target="_blank" rel="noopener noreferrer">
                            {COPY.directions}
                          </a>
                        ) : null}
                        <a className="vm-btn" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">
                          {COPY.calendar}
                        </a>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
      </div>
    </section>
  );
}

function Story({ model }: { model: VarmalaModel }) {
  const kinds = knotKinds(model);
  return (
    <section className="vm-col vm-section">
      <Heading stringing={model.colours.garlands[1]}>{COPY.storyHeading}</Heading>
      <ol className="vm-thread vm-thread-story mt-10">
        {model.story.map((moment, i) => (
          <li key={`${moment.title}-${i}`} className="vm-item">
            <div className="vm-item-body">
              <ThreadFlower kind={kinds[i % kinds.length]} />
              {moment.date ? <p className="text-(--vm-accent)">{moment.date}</p> : null}
              <h3 className="vm-display vm-item-title">{moment.title}</h3>
              {moment.text ? <p className="mt-1.5 max-w-[36ch] leading-relaxed text-(--vm-ink-soft)">{moment.text}</p> : null}
              {moment.photo ? (
                <figure className="vm-photo vm-story-photo mt-5">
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

function Gallery({ model }: { model: VarmalaModel }) {
  const count = model.gallery.length;
  // Wide, then two side by side; a last photo on its own goes wide too.
  const wide = (i: number) => i % 3 === 0 || (i === count - 1 && i % 3 === 1);
  return (
    <section className="vm-section vm-wide">
      <Heading stringing={model.colours.garlands[0]}>{COPY.galleryHeading}</Heading>
      <ul className="vm-gallery mt-10">
        {model.gallery.map((src, i) => (
          <li key={`${src}-${i}`} className={`vm-photo ${wide(i) ? "vm-tile-wide" : ""}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`Photo ${i + 1} of ${count}, ${model.displayNames}`} loading="lazy" decoding="async" />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Rsvp({ model, preview }: { model: VarmalaModel; preview: boolean }) {
  const open = model.rsvp.open || preview;
  return (
    <section className="vm-col vm-section text-center" id="rsvp">
      <Heading stringing={model.colours.garlands[1]}>{COPY.rsvpHeading}</Heading>
      {model.rsvp.note ? <p className="mx-auto mt-5 max-w-[34ch] text-[1.06rem] leading-relaxed text-(--vm-ink-soft)">{model.rsvp.note}</p> : null}
      {model.rsvp.deadlineLabel && open ? (
        <p className="mt-2 text-(--vm-accent)">
          {COPY.rsvpDeadlinePrefix} {model.rsvp.deadlineLabel}
        </p>
      ) : null}
      <div className="mx-auto mt-9 max-w-[26rem]">
        {open ? (
          <VarmalaRsvp slug={model.slug} preview={preview} stringing={model.colours.garlands[0]} />
        ) : (
          <p className="text-[1.08rem] text-(--vm-ink-soft)">{COPY.rsvpClosed}</p>
        )}
      </div>
    </section>
  );
}

function Contacts({ model }: { model: VarmalaModel }) {
  return (
    <section className="vm-col vm-section text-center">
      <Heading stringing={model.colours.garlands[0]}>{COPY.contactsHeading}</Heading>
      <ul className="mt-9 flex flex-col items-center gap-8">
        {model.contacts.map((contact, i) => (
          <li key={`${contact.phone}-${i}`} className="flex flex-col items-center gap-3">
            <div>
              <p className="vm-display text-[1.45rem] leading-tight" lang={langOf(contact.name)}>
                {contact.name}
              </p>
              {contact.label ? <p className="text-(--vm-ink-soft)">{contact.label}</p> : null}
            </div>
            <div className="flex flex-wrap justify-center gap-2.5">
              <a className="vm-btn" href={contact.tel}>
                {COPY.call}
              </a>
              {contact.whatsapp ? (
                <a className="vm-btn" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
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

function Closing({ model }: { model: VarmalaModel }) {
  return (
    <section className="vm-col vm-closing text-center">
      <Ladi stringing={model.colours.garlands[0]} count={13} className="vm-closing-ladi" />
      <p className="vm-display mt-6 text-[clamp(1.7rem,7vw,2.3rem)] leading-tight">{COPY.closing}</p>
      <p className="mt-4 text-(--vm-ink-soft)" lang={langOf(model.displayNames)}>
        {COPY.closingSignoff}, {model.displayNames}
      </p>
    </section>
  );
}
