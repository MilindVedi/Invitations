import type { CSSProperties, ReactNode } from "react";
import { hashString, seeded } from "../kit/random";
import type { TemplateProps } from "../kit/types";
import { COPY, paletteFor, paletteVars } from "./config";
import { Sleeps } from "./countdown";
import { CloudBank, FeltDefs, FIBRE, MoonArt, Peg, StarArt, starTile, TimeOfDay } from "./felt";
import { displayFont, textFont } from "./fonts";
import { toLullabyModel, type LullabyEvent, type LullabyModel } from "./model";
import { LullabyRsvp } from "./rsvp";
import { LullabyStage } from "./stage";
import "./lullaby.css";

/**
 * Lullaby — a baby shower / godh bharai invitation told as a nursery at dusk.
 * See DESIGN.md. All guest-visible content comes from the site (model.ts);
 * the template's own words, palettes and motion from config.ts.
 */
export function LullabyBabyShower({ site, preview = false, skipIntro = false }: TemplateProps) {
  const model = toLullabyModel(site);
  const palette = paletteFor(model.palette);
  const seed = hashString(model.slug + model.title);
  const rootStyle = {
    ...paletteVars(palette),
    "--lb-stars": starTile(palette.cream, seed),
    "--lb-fibre": FIBRE,
  } as CSSProperties;

  const evening = (model.show("hero") && model.cover) || (model.show("message") && model.message) || (model.show("hosts") && model.family.length > 0);

  return (
    <div className={`lb-root ${displayFont.variable} ${textFont.variable}`} style={rootStyle}>
      <FeltDefs />
      <LullabyStage
        skipIntro={skipIntro}
        rememberKey={preview ? null : `welcomeme.opened.${model.slug}`}
        seed={seed}
        gateLine={COPY.gateLine}
        gateHint={COPY.gateHint}
        openLabel={COPY.openLabel}
        heroCopy={<HeroCopy model={model} />}
      >
        {evening ? <Evening model={model} /> : null}
        <div className="lb-dusk-to-night">
          <CloudBank seed={seed} />
        </div>
        <main className="lb-night">
          {model.show("countdown") && model.countdown ? <Countdown model={model} /> : null}
          {model.show("events") && model.events.length > 0 ? <Events events={model.events} /> : null}
          {model.show("story") && model.story.length > 0 ? <Story model={model} /> : null}
          {model.show("gallery") && model.gallery.length > 0 ? <Gallery model={model} seed={seed} /> : null}
          {model.show("rsvp") && model.rsvp.enabled ? <Rsvp model={model} preview={preview} /> : null}
          {model.show("compliments") && model.compliments.names.length > 0 ? <Compliments model={model} /> : null}
          {model.show("contacts") && model.contacts.length > 0 ? <Contacts model={model} /> : null}
          <Closing model={model} />
          <footer className="pb-10 text-center">
            {/* The platform's own site — on a guest's subdomain, "/" would be this invitation. */}
            <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.com"} className="lb-made inline-block px-3 py-3 text-[0.875rem] text-(--lb-cream-soft)">
              {COPY.madeWith}
            </a>
          </footer>
        </main>
      </LullabyStage>
    </div>
  );
}

/* ------------------------------------------------------------------ pieces */

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

function Section({ children, className = "", label }: { children: ReactNode; className?: string; label?: string }) {
  return (
    <section className={`relative mx-auto w-full max-w-[40rem] px-6 py-16 text-center sm:py-20 ${className}`} aria-label={label}>
      {children}
    </section>
  );
}

function Heading({ children }: { children: ReactNode }) {
  return <h2 className="lb-display text-[clamp(2rem,8.6vw,2.6rem)] leading-tight text-(--lb-cream)">{children}</h2>;
}

function HeroCopy({ model }: { model: LullabyModel }) {
  const long = model.names.length > 22;
  return (
    <div className="flex flex-col items-center px-6 text-center">
      {model.invocation ? (
        <p lang={model.invocationLang} className="lb-rise mb-3 text-[1.0625rem] font-semibold text-(--lb-ink-soft)" style={delay(150)}>
          {model.invocation}
        </p>
      ) : null}
      <h1 className={`lb-display lb-rise lb-names ${long ? "lb-names-long" : ""}`} style={delay(250)}>
        {model.pair ? (
          <>
            {model.pair[0]} <span className="whitespace-nowrap">&amp; {model.pair[1]}</span>
          </>
        ) : (
          model.title
        )}
      </h1>
      {model.subtitle ? (
        <p className="lb-rise mt-3 max-w-[24ch] text-[1.25rem] leading-snug text-(--lb-ink-soft)" style={delay(420)}>
          {model.subtitle}
        </p>
      ) : null}
      {model.dateLine ? (
        <p className="lb-rise mt-5 text-[1.0625rem] leading-relaxed text-(--lb-ink)" style={delay(560)}>
          <span className="font-bold">{model.dateLine}</span>
          {model.placeLine ? <span className="block text-(--lb-ink-soft)">{model.placeLine}</span> : null}
        </p>
      ) : null}
    </div>
  );
}

function Evening({ model }: { model: LullabyModel }) {
  const family = model.show("hosts") ? model.family : [];
  const message = model.show("message") ? model.message : undefined;
  const cover = model.show("hero") ? model.cover : undefined;
  return (
    <div className="lb-evening">
      <Section className="pb-6 pt-14">
        {cover ? (
          <figure className="lb-frame mx-auto mb-14">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cover} alt={model.names} loading="lazy" decoding="async" />
          </figure>
        ) : null}
        {message ? <p className="mx-auto max-w-[31ch] text-[1.1875rem] leading-[1.75] text-(--lb-ink)">{message}</p> : null}
        {family.length > 0 ? (
          <div className={message || cover ? "mt-14" : ""}>
            <h2 className="lb-display text-[1.75rem] text-(--lb-ink)">{COPY.hostsHeading}</h2>
            <ul className="mt-6 flex flex-col items-center gap-6">
              {family.map((person, i) => (
                <li key={`${person.name}-${i}`} className="flex flex-col items-center">
                  {person.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={person.photo} alt={person.name} loading="lazy" decoding="async" className="lb-host-photo mb-3" />
                  ) : null}
                  <p className="text-[1.3125rem] font-bold leading-snug text-(--lb-ink)">{person.name}</p>
                  {person.role ? <p className="text-[1.0625rem] text-(--lb-ink-soft)">{person.role}</p> : null}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </Section>
    </div>
  );
}

function Countdown({ model }: { model: LullabyModel }) {
  const countdown = model.countdown!;
  const event = model.events.find((e) => e.startsAt === countdown.target);
  const start = event?.timeLabel.split(" – ")[0] ?? "";
  return (
    <Section className="pt-10">
      <Sleeps target={countdown.target} label={countdown.label} timeText={start} dateText={event ? `${event.dayLabel}, ${start}` : undefined} />
    </Section>
  );
}

function Events({ events }: { events: LullabyEvent[] }) {
  return (
    <Section>
      <Heading>{COPY.eventsHeading}</Heading>
      <div className="mt-10 flex flex-col gap-8">
        {events.map((event) => (
          <article key={event.id} className="lb-patch px-6 pb-7 pt-8 text-left sm:px-9">
            <h3 className="lb-display text-[1.875rem] leading-tight text-(--lb-cream)">{event.name}</h3>
            <div className="mt-5 flex gap-3">
              <TimeOfDay daytime={event.daytime} />
              <p className="text-[1.0625rem] leading-snug text-(--lb-cream)">
                <span className="font-bold">{event.dayLabel}</span>
                <span className="block text-(--lb-moon)">{event.timeLabel}</span>
              </p>
            </div>
            {event.venueName || event.address ? (
              <p className="mt-4 text-[1.0625rem] leading-snug text-(--lb-cream)">
                {event.venueName ? <span className="font-bold">{event.venueName}</span> : null}
                {event.address ? <span className="block text-(--lb-cream-soft)">{event.address}</span> : null}
              </p>
            ) : null}
            {event.dressCode ? (
              <p className="mt-4 text-[1.0625rem] leading-snug text-(--lb-cream)">
                <span className="text-(--lb-cream-soft)">{COPY.dressCodeLabel}: </span>
                {event.dressCode}
              </p>
            ) : null}
            {event.notes ? <p className="mt-4 text-[1.0625rem] leading-relaxed text-(--lb-cream-soft)">{event.notes}</p> : null}
            <div className="mt-7 flex flex-wrap gap-3">
              {event.directionsUrl ? (
                <a className="lb-btn lb-btn-moon flex-1" href={event.directionsUrl} target="_blank" rel="noopener noreferrer">
                  {COPY.directions}
                </a>
              ) : null}
              <a className="lb-btn lb-btn-thread flex-1" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">
                {COPY.calendar}
              </a>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}

function Story({ model }: { model: LullabyModel }) {
  return (
    <Section>
      <Heading>{COPY.storyHeading}</Heading>
      <ol className="lb-story mt-10 flex flex-col">
        {model.story.map((moment, i) => (
          <li key={`${moment.title}-${i}`} className="lb-story-item flex flex-col items-center pb-12 last:pb-0">
            <StarArt alt={i % 2 === 1} className="relative z-[1] w-9" />
            {moment.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={moment.photo} alt={moment.title} loading="lazy" decoding="async" className="lb-story-photo mt-5" />
            ) : null}
            <div className="lb-story-text mt-4 flex flex-col items-center px-2">
              {moment.date ? <p className="text-[1rem] font-bold text-(--lb-moon)">{moment.date}</p> : null}
              <h3 className="lb-display mt-1 text-[1.625rem] leading-tight text-(--lb-cream)">{moment.title}</h3>
              {moment.text ? <p className="mt-2 max-w-[30ch] text-[1.0625rem] leading-relaxed text-(--lb-cream-soft)">{moment.text}</p> : null}
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

function Gallery({ model, seed }: { model: LullabyModel; seed: number }) {
  const rand = seeded(seed + 21);
  return (
    <section className="py-16 text-center sm:py-20">
      <Heading>{COPY.galleryHeading}</Heading>
      <div className="lb-garland mt-8" role="region" aria-label={COPY.galleryRegion} tabIndex={0}>
        <ul className="lb-garland-row">
          <GarlandEnd side="start" />
          {model.gallery.map((src, i) => (
            <li key={`${src}-${i}`} className="lb-garland-item">
              <svg className="lb-garland-thread" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                <path d="M0 6Q50 34 100 6" fill="none" stroke="var(--lb-cream-soft)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
              </svg>
              <div className="lb-garland-hang" style={{ "--tilt": `${((rand() - 0.5) * 7).toFixed(2)}deg` } as CSSProperties}>
                <Peg />
                <div className="lb-photo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={`${model.names} — photo ${i + 1}`} loading="lazy" decoding="async" />
                </div>
              </div>
            </li>
          ))}
          <GarlandEnd side="end" />
        </ul>
      </div>
    </section>
  );
}

function GarlandEnd({ side }: { side: "start" | "end" }) {
  return (
    <li className="lb-garland-end" aria-hidden="true">
      <svg className="lb-garland-thread" viewBox="0 0 100 30" preserveAspectRatio="none" focusable="false">
        <path d={side === "start" ? "M0 -6Q60 14 100 6" : "M0 6Q40 14 100 -6"} fill="none" stroke="var(--lb-cream-soft)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
      </svg>
    </li>
  );
}

function Rsvp({ model, preview }: { model: LullabyModel; preview: boolean }) {
  return (
    <Section>
      <Heading>{COPY.rsvpHeading}</Heading>
      {model.rsvp.note ? <p className="mx-auto mt-4 max-w-[30ch] text-[1.125rem] leading-relaxed text-(--lb-cream-soft)">{model.rsvp.note}</p> : null}
      {model.rsvp.deadlineLabel ? (
        <p className="mt-3 text-[1.0625rem] font-bold text-(--lb-moon)">
          {COPY.rsvpDeadlinePrefix} {model.rsvp.deadlineLabel}
        </p>
      ) : null}
      <div className="mt-9">
        {model.rsvp.open || preview ? (
          <LullabyRsvp slug={model.slug} preview={preview} />
        ) : (
          <p className="lb-patch mx-auto max-w-[24rem] px-6 py-7 text-[1.125rem] leading-relaxed text-(--lb-cream)">{COPY.rsvpClosed}</p>
        )}
      </div>
    </Section>
  );
}

/* Good wishes from the wider family: a quiet list under one felt star. */
function Compliments({ model }: { model: LullabyModel }) {
  const names = model.compliments.names;
  return (
    <Section className="!pb-4 sm:!pb-6">
      <h2 className="lb-display text-[1.75rem] text-balance text-(--lb-cream)">{model.compliments.title}</h2>
      <StarArt className="mx-auto mt-3 w-6" />
      <ul className={`mx-auto mt-6 max-w-[34rem] ${names.length > 4 ? "sm:columns-2 sm:gap-x-10" : ""}`}>
        {names.map((name, i) => (
          <li key={`${name}-${i}`} className="break-inside-avoid pb-4 text-[1.1875rem] leading-snug text-balance text-(--lb-cream-soft)">
            {name}
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Contacts({ model }: { model: LullabyModel }) {
  return (
    <Section>
      <h2 className="lb-display text-[1.75rem] text-(--lb-cream)">{COPY.contactsHeading}</h2>
      <ul className="mt-7 flex flex-col items-center gap-8">
        {model.contacts.map((contact, i) => (
          <li key={`${contact.phone}-${i}`} className="flex flex-col items-center">
            <p className="text-[1.25rem] font-bold text-(--lb-cream)">{contact.name}</p>
            {contact.label ? <p className="text-[1.0625rem] text-(--lb-cream-soft)">{contact.label}</p> : null}
            <div className="mt-3 flex gap-3">
              <a className="lb-btn lb-btn-thread" href={contact.tel}>
                {COPY.call}
              </a>
              {contact.whatsapp ? (
                <a className="lb-btn lb-btn-thread" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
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

function Closing({ model }: { model: LullabyModel }) {
  return (
    <section className="flex flex-col items-center px-6 pb-16 pt-12 text-center">
      <div className="lb-closing-moon">
        <MoonArt className="w-20" />
      </div>
      <p className="lb-display mt-8 text-[clamp(1.9rem,8vw,2.4rem)] leading-tight text-(--lb-cream)">{COPY.closing}</p>
      <p className="mt-3 text-[1.125rem] text-(--lb-cream-soft)">
        {COPY.closingSignoff} {model.names}
      </p>
    </section>
  );
}
