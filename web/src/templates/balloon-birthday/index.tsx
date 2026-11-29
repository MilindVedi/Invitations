import type { CSSProperties, ReactNode } from "react";
import type { KitEvent } from "../kit/model";
import { seeded } from "../kit/random";
import type { TemplateProps } from "../kit/types";
import { COPY, paletteFor, paletteVars } from "./config";
import { Countdown } from "./countdown";
import { displayFont, textFont } from "./fonts";
import { BalloonGate } from "./gate";
import { fitSize, toBalloonModel, type BalloonModel } from "./model";
import { BalloonShape, Bunting, Cake, Cloud, CloudEdge, Hills, Icon, PaperNumeral, PhotoMount, scallopPath, Sun, type Paper } from "./paper";
import { BalloonRsvp } from "./rsvp";
import "./balloon.css";

/**
 * Balloon Pop — a children's birthday invitation set in a paper pop-up book.
 * See DESIGN.md. All guest-visible content comes from the site (model.ts);
 * the template's own words, palettes and timing from config.ts.
 */
export function BalloonPop({ site, preview = false, skipIntro = false }: TemplateProps) {
  const model = toBalloonModel(site);
  const palette = paletteFor(model.palette);

  return (
    <div className={`bp-root ${displayFont.variable} ${textFont.variable}`} style={paletteVars(palette) as CSSProperties}>
      <BalloonGate
        names={model.names}
        lead={model.namesAreTitle ? COPY.gateLeadTitle : COPY.gateLead}
        milestone={model.milestone}
        initial={model.initial}
        pops={model.pops}
        seed={model.seed}
        rememberKey={preview ? null : `welcomeme.opened.${model.slug}`}
        skipIntro={skipIntro}
      >
        <main>
          {model.show("hero") ? <Hero model={model} /> : <div className="bp-sky h-10" />}
          {model.show("hosts") || model.show("message") ? <Welcome model={model} /> : null}
          {model.show("countdown") && model.countdown ? <CountdownBand model={model} /> : null}
          {model.show("events") && model.events.length > 0 ? <Events events={model.events} /> : null}
          {model.show("story") && model.story.length > 0 ? <Story model={model} /> : null}
          {model.show("gallery") && model.gallery.length > 0 ? <Gallery model={model} /> : null}
          {model.show("rsvp") && model.rsvp.enabled ? <Rsvp model={model} preview={preview} /> : null}
          {model.show("compliments") && model.compliments.names.length > 0 ? <Compliments model={model} /> : null}
          {model.show("contacts") && model.contacts.length > 0 ? <Contacts model={model} /> : null}
          <Closing model={model} />
        </main>
      </BalloonGate>
    </div>
  );
}

/* ------------------------------------------------------------------ pieces */

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

function Section({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`bp-section ${className}`}>{children}</section>;
}

function Heading({ children }: { children: ReactNode }) {
  return <h2 className="bp-display bp-letters bp-heading">{children}</h2>;
}

function Hero({ model }: { model: BalloonModel }) {
  const turning = Boolean(model.milestone) && !model.namesAreTitle;
  const first = model.first;
  const nameSize = fitSize(model.names, { maxVw: model.namesAreTitle ? 13 : 17, maxRem: model.namesAreTitle ? 4.4 : 6 });
  const alt = model.names;

  return (
    <>
      <section className="bp-hero bp-sky">
        <Bunting swags={2} className="bp-pop bp-hero-bunting sm:hidden" />
        <Bunting swags={5} className="bp-pop bp-hero-bunting hidden sm:block" />
        <div className="bp-pop bp-hero-sun" style={delay(80)}>
          <Sun className="h-full w-full" />
        </div>
        <div className="bp-pop bp-hero-cloud bp-hero-cloud-a" style={delay(140)}>
          <Cloud className="bp-drift w-full" />
        </div>
        <div className="bp-pop bp-hero-cloud bp-hero-cloud-b" style={delay(200)}>
          <Cloud flip className="bp-drift bp-drift-slow w-full" />
        </div>
        {/* One balloon keeps the party in the sky after the bunch has gone — swaying, never floating off. */}
        <div className="bp-pop bp-hero-balloon" style={delay(520)} aria-hidden="true">
          <div className="bp-hero-balloon-sway">
            <BalloonShape paper="c3" className="w-full" />
            <svg viewBox="0 0 20 60" className="mx-auto -mt-1 block w-3" focusable="false">
              <path d="M10 0C3 14 17 26 10 40C6 48 10 54 10 60" fill="none" stroke="var(--bp-ink-soft)" strokeWidth="1.4" />
            </svg>
          </div>
        </div>

        <div className="bp-hero-body">
          {model.invocation ? (
            <p className="bp-pop mb-5 text-[1.05rem] font-medium text-(--bp-ink-soft)" style={delay(180)}>
              {model.invocation}
            </p>
          ) : null}
          <h1 className="flex flex-col items-center">
            <span className="sr-only">{model.title}</span>
            <span className="bp-pop bp-display bp-letters bp-hero-name" style={{ ...delay(240), fontSize: nameSize }} aria-hidden="true">
              {model.names}
            </span>
            {turning ? (
              <span className="bp-pop bp-turning" style={delay(320)} aria-hidden="true">
                {model.plural ? COPY.turningMany : COPY.turningOne}
              </span>
            ) : null}
          </h1>

          <div className="bp-badge-wrap">
            <div className="bp-pop bp-badge" style={delay(380)}>
              <svg viewBox="0 0 200 200" className="bp-badge-scallop bp-lift" aria-hidden="true" focusable="false">
                <path d={scallopPath(100, 100, 91, 24)} fill="var(--bp-paper)" />
              </svg>
              {model.cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="bp-badge-photo" src={model.cover} alt={alt} loading="eager" decoding="async" draggable={false} />
              ) : (
                <div className="bp-badge-fill">
                  {model.milestone ? (
                    <PaperNumeral value={model.milestone} className={`bp-numeral-solo ${model.milestone.length > 2 ? "bp-numeral-long" : ""}`} />
                  ) : (
                    <span className="bp-display bp-badge-initial" aria-hidden="true">
                      {model.initial}
                    </span>
                  )}
                </div>
              )}
            </div>
            {model.cover && model.milestone ? (
              <div className="bp-pop bp-badge-numeral" style={delay(560)}>
                <PaperNumeral value={model.milestone} className={model.milestone.length > 2 ? "bp-numeral-long" : ""} />
              </div>
            ) : null}
          </div>

          {model.subtitle ? (
            <p className="bp-pop mt-7 max-w-[24ch] text-[1.25rem] font-medium leading-snug" style={delay(640)}>
              {model.subtitle}
            </p>
          ) : null}
        </div>

        <Hills className="bp-hero-hills" layerClass="bp-rise" />
      </section>

      {first ? (
        <div className="bp-hero-foot bp-pop" style={delay(700)}>
          <p className="bp-display text-[clamp(1.45rem,6.4vw,1.8rem)] leading-tight">{first.dayLabel}</p>
          <p className="mt-1.5 text-[1.12rem] font-medium text-(--bp-ink-soft)">{first.timeLabel}</p>
          {first.venueName ? <p className="mt-0.5 text-[1.12rem] font-medium text-(--bp-ink-soft)">{first.venueName}</p> : null}
        </div>
      ) : null}
    </>
  );
}

function Welcome({ model }: { model: BalloonModel }) {
  const message = model.show("message") ? model.message : undefined;
  const hosts = model.show("hosts") ? model.hostNames : undefined;
  if (!message && !hosts) return null;
  return (
    <Section className="bp-welcome">
      {message ? <p className="bp-message">{message}</p> : null}
      {hosts ? (
        <p className={`flex flex-col items-center gap-1 ${message ? "mt-9" : ""}`}>
          <span className="text-[1.05rem] font-medium text-(--bp-ink-soft)">{COPY.hostedBy}</span>
          <span className="bp-display text-[clamp(1.5rem,6.6vw,1.9rem)] leading-tight">{hosts}</span>
        </p>
      ) : null}
    </Section>
  );
}

function CountdownBand({ model }: { model: BalloonModel }) {
  const countdown = model.countdown!;
  const event = model.events.find((e) => e.startsAt === countdown.target);
  return (
    <section className="bp-band bp-sky">
      <CloudEdge side="top" />
      <div className="bp-band-body">
        <Countdown target={countdown.target} dateText={event && model.events.length > 1 ? `${event.name}, ${event.shortDayLabel}` : undefined} />
      </div>
      <CloudEdge side="bottom" />
    </section>
  );
}

const TAG_TINTS = ["var(--bp-tint2)", "var(--bp-tint3)", "var(--bp-tint1)"];

function Events({ events }: { events: KitEvent[] }) {
  return (
    <Section>
      <Heading>{COPY.eventsHeading}</Heading>
      <div className="mt-14 flex flex-col gap-16">
        {events.map((event, i) => (
          <article key={event.id} className="bp-gift" style={{ "--tilt": `${i % 2 ? 1.2 : -1}deg`, "--tint": TAG_TINTS[i % TAG_TINTS.length] } as CSSProperties}>
            <svg viewBox="0 0 60 70" className="bp-gift-twine" aria-hidden="true" focusable="false">
              <path d="M30 66C18 52 14 30 24 12C27 6 33 6 36 12C46 30 42 52 30 66" />
              <path d="M24 12C20 6 12 2 4 0M36 12C40 6 48 2 56 0" />
            </svg>
            <div className="bp-gift-card">
              <span className="bp-gift-hole" aria-hidden="true" />
              <h3 className="bp-display mt-6 text-center text-[clamp(1.6rem,7vw,1.95rem)] leading-tight">{event.name}</h3>
              <div className="mt-6 flex items-center gap-4">
                <div className="bp-calendar" aria-hidden="true">
                  <span className="bp-calendar-month">{event.date.monthShort}</span>
                  <span className="bp-display bp-calendar-day">{event.date.day}</span>
                </div>
                <div className="min-w-0">
                  <p className="text-[1.15rem] font-semibold leading-snug">{event.dayLabel}</p>
                  <p className="text-[1.08rem] font-medium text-(--bp-ink-soft)">{event.timeLabel}</p>
                </div>
              </div>
              {event.venueName || event.address ? (
                <div className="mt-5">
                  {event.venueName ? <p className="text-[1.15rem] font-semibold leading-snug">{event.venueName}</p> : null}
                  {event.address ? <p className="mt-0.5 text-[1.02rem] leading-snug text-(--bp-ink-soft)">{event.address}</p> : null}
                </div>
              ) : null}
              {event.dressCode ? (
                <p className="mt-4 text-[1.05rem] leading-snug">
                  <span className="font-semibold">{COPY.dressCode}: </span>
                  {event.dressCode}
                </p>
              ) : null}
              {event.notes ? <p className="bp-notes">{event.notes}</p> : null}
              <div className="mt-6 flex flex-wrap gap-3">
                {event.directionsUrl ? (
                  <a className="bp-btn grow" href={event.directionsUrl} target="_blank" rel="noopener noreferrer">
                    <Icon name="pin" />
                    {COPY.directions}
                  </a>
                ) : null}
                <a className="bp-btn grow" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">
                  <Icon name="calendar" />
                  {COPY.calendar}
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}

const MATS: Paper[] = ["c2", "c3", "c1"];

function Story({ model }: { model: BalloonModel }) {
  return (
    <Section>
      <Heading>{COPY.storyHeading}</Heading>
      <ol className="mt-12 flex flex-col gap-14">
        {model.story.map((moment, i) => (
          <li key={`${moment.title}-${i}`} className="flex flex-col items-center text-center">
            {moment.photo ? (
              <PhotoMount src={moment.photo} alt={moment.title} mat={MATS[i % MATS.length]} tilt={i % 2 ? 2.2 : -2} ratio="4 / 3" className="mb-7 w-[min(78vw,20rem)]" />
            ) : (
              <BalloonShape paper={MATS[i % MATS.length]} className="mb-4 w-9" />
            )}
            {moment.date ? <p className="text-[1rem] font-medium text-(--bp-ink-soft)">{moment.date}</p> : null}
            <h3 className="bp-display mt-1 text-[1.6rem] leading-tight">{moment.title}</h3>
            {moment.text ? <p className="mt-2 max-w-[30ch] text-[1.1rem] leading-relaxed text-(--bp-ink-soft)">{moment.text}</p> : null}
          </li>
        ))}
      </ol>
    </Section>
  );
}

function Gallery({ model }: { model: BalloonModel }) {
  const r = seeded(model.seed + 3);
  const photos = model.gallery;
  const odd = photos.length % 2 === 1;
  return (
    <Section className="!max-w-[40rem]">
      <Heading>{COPY.galleryHeading}</Heading>
      <div className={`mt-12 grid items-start gap-x-4 gap-y-6 ${photos.length > 1 ? "grid-cols-2" : "mx-auto max-w-[22rem] grid-cols-1"}`}>
        {photos.map((src, i) => {
          const wide = odd && i === 0 && photos.length > 1;
          const tilt = Math.round((r() - 0.5) * 50) / 10;
          return (
            <PhotoMount
              key={`${src}-${i}`}
              src={src}
              alt={`${model.names} — ${i + 1}`}
              mat={MATS[i % MATS.length]}
              tilt={tilt}
              ratio={wide || photos.length === 1 ? "4 / 3" : Math.floor((odd ? i - 1 : i) / 2) % 2 ? "1 / 1" : "4 / 5"}
              className={wide ? "col-span-2" : ""}
            />
          );
        })}
      </div>
    </Section>
  );
}

function Rsvp({ model, preview }: { model: BalloonModel; preview: boolean }) {
  return (
    <Section>
      <div className="bp-sheet-wrap">
        <div className="bp-sheet">
          <Heading>{COPY.rsvpHeading}</Heading>
          {model.rsvp.note ? <p className="mx-auto mt-4 max-w-[30ch] text-[1.08rem] leading-relaxed text-(--bp-ink-soft)">{model.rsvp.note}</p> : null}
          {model.rsvp.deadlineLabel ? (
            <p className="mt-3 text-[1.05rem] font-semibold">
              {COPY.rsvpDeadlinePrefix} {model.rsvp.deadlineLabel}
            </p>
          ) : null}
          <div className="mt-8">
            {model.rsvp.open ? (
              <BalloonRsvp slug={model.slug} preview={preview} seed={model.seed} />
            ) : (
              <p className="text-[1.1rem] font-medium text-(--bp-ink-soft)">{COPY.rsvpClosed}</p>
            )}
          </div>
        </div>
      </div>
    </Section>
  );
}

/* Good wishes from the family: a string of little paper balloons, one per name. */
function Compliments({ model }: { model: BalloonModel }) {
  const names = model.compliments.names;
  return (
    <Section className="!pt-4">
      <h2 className="bp-display text-[clamp(1.6rem,7vw,2rem)] leading-tight text-balance">{model.compliments.title}</h2>
      <ul className={`mx-auto mt-7 max-w-[28rem] ${names.length > 3 ? "sm:columns-2 sm:gap-x-8" : ""}`}>
        {names.map((name, i) => (
          <li key={`${name}-${i}`} className="flex break-inside-avoid flex-col items-center gap-1.5 pb-5">
            <BalloonShape paper={MATS[i % MATS.length]} className="w-4" />
            <span className="text-[1.15rem] font-semibold leading-snug text-balance">{name}</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Contacts({ model }: { model: BalloonModel }) {
  return (
    <Section className="!pt-4">
      <h2 className="bp-display text-[clamp(1.6rem,7vw,2rem)] leading-tight">{COPY.contactsHeading}</h2>
      <ul className="mt-8 flex flex-col gap-7">
        {model.contacts.map((contact, i) => (
          <li key={`${contact.phone}-${i}`} className="flex flex-col items-center gap-3">
            <div>
              <p className="text-[1.25rem] font-semibold leading-tight">{contact.name}</p>
              {contact.label ? <p className="mt-0.5 text-[1rem] text-(--bp-ink-soft)">{contact.label}</p> : null}
            </div>
            <div className="flex gap-3">
              <a className="bp-btn" href={contact.tel}>
                <Icon name="phone" />
                {COPY.call}
              </a>
              {contact.whatsapp ? (
                <a className="bp-btn" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
                  <Icon name="chat" />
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

function Closing({ model }: { model: BalloonModel }) {
  const from = (model.show("hosts") && model.hostNames) || model.names;
  return (
    <section className="bp-closing bp-sky">
      <CloudEdge side="top" />
      <div className="bp-closing-body">
        <p className="bp-display bp-letters text-[clamp(2.2rem,10vw,3.2rem)] leading-[0.95]">{COPY.closing}</p>
        <p className="mt-4 text-[1.15rem] font-medium text-(--bp-ink-soft)">
          {COPY.closingSignoff} {from}
        </p>
      </div>
      <div className="bp-closing-scene">
        <Hills className="bp-closing-hills" />
        <Cake milestone={model.milestone} seed={model.seed} className="bp-cake" />
      </div>
      <footer className="bp-footer">
        {/* The platform's own site — on a guest's subdomain, "/" would be this invitation. */}
        <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.com"}>{COPY.madeWith}</a>
      </footer>
    </section>
  );
}
