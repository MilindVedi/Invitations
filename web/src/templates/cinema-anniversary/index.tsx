import type { CSSProperties, ReactNode } from "react";
import type { TemplateProps } from "../kit/types";
import { seeded } from "../kit/random";
import { COPY, paletteFor, paletteVars } from "./config";
import { Leader } from "./countdown";
import { displayFont, textFont } from "./fonts";
import { toCinemaModel, type CinemaModel } from "./model";
import { Bulbs, Fan, GRAIN, Reel, Seats, sprocketTile } from "./ornaments";
import { TicketRsvp } from "./rsvp";
import { Theatre } from "./theatre";
import "./cinema.css";

/**
 * Silver Screen — an anniversary invitation set in an old Bombay single-screen
 * cinema. See DESIGN.md. Content from the site (model.ts); template choices
 * from config.ts.
 */
export function CinemaAnniversary({ site, preview = false, skipIntro = false }: TemplateProps) {
  const model = toCinemaModel(site);
  const palette = paletteFor(site.content.theme.palette);
  const rootStyle = {
    ...paletteVars(palette),
    "--ss-grain": GRAIN,
    "--ss-sprockets": sprocketTile(palette.cream),
  } as CSSProperties;

  return (
    <div className={`ss-root ${displayFont.variable} ${textFont.variable}`} style={rootStyle}>
      <Theatre
        skipIntro={skipIntro}
        rememberKey={preview ? null : `welcomeme.opened.${model.slug}`}
        marquee={<Marquee />}
        pelmet={<PelmetFan initials={model.initials} />}
        screen={<TitleCard model={model} />}
        apron={<Apron model={model} />}
        seats={<Seats className="h-full w-full" />}
        ticketLabel={COPY.openTicket}
        ticketSmall={COPY.openTicketSmall}
        hint={COPY.openHint}
        openLabel={COPY.openLabel}
      >
        <main className="ss-house">
          {(model.show("hosts") && model.family.length > 0) || (model.show("message") && model.message) ? <Credits model={model} /> : null}
          {model.show("countdown") && model.countdown ? <Countdown model={model} /> : null}
          {model.show("story") && model.story.length > 0 ? <Story model={model} /> : null}
          {model.show("events") && model.events.length > 0 ? <Events model={model} /> : null}
          {model.show("gallery") && model.gallery.length > 0 ? <Gallery photos={model.gallery} alt={model.billing} /> : null}
          {model.show("rsvp") && model.rsvp.enabled ? <Rsvp model={model} preview={preview} /> : null}
          {model.show("compliments") && model.compliments.names.length > 0 ? <SpecialThanks model={model} /> : null}
          {model.show("contacts") && model.contacts.length > 0 ? <BoxOffice model={model} /> : null}
          <Closing model={model} />
          <footer className="pb-10 text-center">
            {/* The platform's own site — on a guest's subdomain, "/" would be this invitation. */}
            <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.com"} className="text-[0.88rem] italic text-(--ss-cream-soft) underline-offset-4 hover:underline">
              {COPY.madeWith}
            </a>
          </footer>
        </main>
      </Theatre>
    </div>
  );
}

/* ------------------------------------------------------------------ hero */

function Marquee() {
  return (
    <div className="ss-sign">
      <Bulbs />
      <div className="ss-sign-panel">
        <span className="ss-sign-dim ss-display">{COPY.marquee}</span>
        <span className="ss-sign-lit ss-display" aria-hidden="true">
          {COPY.marquee}
        </span>
      </div>
    </div>
  );
}

function PelmetFan({ initials }: { initials: string[] }) {
  return (
    <div className="relative w-[7.5rem] sm:w-[9rem]">
      <Fan className="block w-full" />
      {initials.length ? (
        <span className="ss-display absolute inset-x-0 bottom-[3px] text-center text-[1.05rem] leading-none text-(--ss-brass-light) sm:text-[1.25rem]" aria-hidden="true">
          {initials.join(" ✦ ")}
        </span>
      ) : null}
    </div>
  );
}

function TitleCard({ model }: { model: CinemaModel }) {
  const names = model.pair ?? [model.honorees[0] ?? model.title];
  return (
    <>
      {model.cover ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={model.cover} alt="" className="ss-cover" decoding="async" fetchPriority="high" />
        </>
      ) : null}
      <div className="ss-titlecard">
        {model.invocation ? (
          <p className="mb-4 text-[1rem] text-(--ss-brass-light)" lang={model.invocationHindi ? "hi" : undefined}>
            {model.invocation}
          </p>
        ) : null}
        {model.milestoneLine ? <p className="ss-display ss-milestone">{model.milestoneLine}</p> : null}
        <h1 className={`ss-names ss-names-${model.nameScale}`} data-ss-title tabIndex={-1}>
          {names.length === 2 ? (
            <>
              <span className="block">{names[0]}</span>
              <span className="ss-amp" aria-hidden="true">
                &amp;
              </span>
              <span className="sr-only">and</span>
              <span className="block">{names[1]}</span>
            </>
          ) : (
            <span className="block">{names[0]}</span>
          )}
        </h1>
        {model.subtitle ? <p className="mt-4 max-w-[26ch] text-[1.08rem] italic leading-snug text-(--ss-cream)">{model.subtitle}</p> : null}
      </div>
    </>
  );
}

function Apron({ model }: { model: CinemaModel }) {
  if (!model.dateLine) return null;
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <p className="ss-display text-[1.3rem] text-(--ss-brass-light)">
        {model.dateLine}
        {model.showTimes[0] ? <span className="text-(--ss-cream)">{`, ${model.showTimes[0]}`}</span> : null}
      </p>
      {model.placeLine ? <p className="text-[1.02rem] italic text-(--ss-cream-soft)">{model.placeLine}</p> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ page */

function Section({ children, className = "", label }: { children: ReactNode; className?: string; label?: string }) {
  return (
    <section className={`ss-section ${className}`} aria-label={label}>
      {children}
    </section>
  );
}

function Heading({ children }: { children: ReactNode }) {
  return <h2 className="ss-display ss-heading">{children}</h2>;
}

function Credits({ model }: { model: CinemaModel }) {
  const family = model.show("hosts") ? model.family : [];
  const message = model.show("message") ? model.message : undefined;
  return (
    <Section className="pt-24">
      {family.length > 0 ? (
        <ul className="flex flex-col items-center gap-9">
          {family.map((person, i) => (
            <li key={`${person.name}-${i}`} className="flex flex-col items-center gap-2">
              {person.role ? <p className="text-[1.02rem] italic text-(--ss-brass-light)">{person.role}</p> : null}
              <p className="ss-display max-w-[18ch] text-[clamp(1.6rem,7vw,2.1rem)] leading-tight text-(--ss-cream)">{person.name}</p>
            </li>
          ))}
        </ul>
      ) : null}
      {message ? (
        <p className={`mx-auto max-w-[34ch] text-[1.1rem] leading-[1.75] text-(--ss-cream-soft) ${family.length ? "mt-14" : ""}`}>{message}</p>
      ) : null}
    </Section>
  );
}

function Countdown({ model }: { model: CinemaModel }) {
  const target = model.countdown!;
  const event = model.events.find((e) => e.startsAt === target.target);
  return (
    <Section>
      <Heading>{COPY.countdownHeading}</Heading>
      <div className="mt-10">
        <Leader target={target.target} label={target.label} dateText={event ? `${event.dayLabel}, ${event.timeLabel.split(" – ")[0]}` : undefined} />
      </div>
    </Section>
  );
}

function Story({ model }: { model: CinemaModel }) {
  const rand = seeded(model.story.length * 7 + model.title.length);
  return (
    <Section>
      <Heading>{COPY.storyHeading}</Heading>
      <ol className="mt-14 flex flex-col gap-16">
        {model.story.map((chapter, i) => {
          const tilt = ((rand() - 0.5) * 3).toFixed(2);
          return (
            <li key={`${chapter.title}-${i}`} className="ss-chapter">
              <div className="ss-clipping" style={{ "--ss-tilt": `${tilt}deg` } as CSSProperties}>
                <span className="ss-rail ss-rail-l" aria-hidden="true" />
                <div className="ss-frame-band">
                  <span className="ss-edge" aria-hidden="true">
                    {model.edgeCodes[i]} {chapter.date ? `▸ ${chapter.date}` : ""}
                  </span>
                  <div className="ss-frame">
                    {chapter.photo ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={chapter.photo} alt={chapter.title} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                      </>
                    ) : (
                      <div className="ss-intertitle" aria-hidden="true">
                        <span className="ss-display">{chapter.date ?? chapter.title}</span>
                      </div>
                    )}
                  </div>
                </div>
                <span className="ss-rail ss-rail-r" aria-hidden="true" />
              </div>
              <div className="ss-caption">
                {chapter.date ? <p className="text-[1rem] italic text-(--ss-brass-light)">{chapter.date}</p> : null}
                <h3 className="ss-display mt-1 text-[1.6rem] leading-tight text-(--ss-cream)">{chapter.title}</h3>
                {chapter.text ? <p className="mt-3 max-w-[32ch] text-[1.06rem] leading-[1.7] text-(--ss-cream-soft)">{chapter.text}</p> : null}
              </div>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}

function Events({ model }: { model: CinemaModel }) {
  return (
    <Section>
      <Heading>{COPY.eventsHeading}</Heading>
      <div className="mt-12 flex flex-col gap-10">
        {model.events.map((event, i) => (
          <article key={event.id} className="ss-board">
            <p className="ss-display text-[2.4rem] leading-none text-(--ss-brass-light)">{model.showTimes[i]}</p>
            <h3 className="ss-display mt-3 text-[1.6rem] leading-tight text-(--ss-cream)">{event.name}</h3>
            <p className="mt-2 text-[1.04rem] text-(--ss-cream)">
              {event.dayLabel}
              {event.endsAt ? <span className="block text-[0.96rem] text-(--ss-cream-soft)">{event.timeLabel}</span> : null}
            </p>
            {event.venueName || event.address ? (
              <div className="ss-board-rule mt-5 pt-5">
                {event.venueName ? <p className="text-[1.08rem] font-bold text-(--ss-cream)">{event.venueName}</p> : null}
                {event.address ? <p className="mt-1 text-[0.98rem] leading-snug text-(--ss-cream-soft)">{event.address}</p> : null}
              </div>
            ) : null}
            {event.dressCode ? (
              <p className="mt-4 text-[1rem] text-(--ss-cream)">
                <span className="italic text-(--ss-brass-light)">{COPY.dressCodeLabel}: </span>
                {event.dressCode}
              </p>
            ) : null}
            {event.notes ? <p className="mt-3 text-[1rem] italic leading-relaxed text-(--ss-cream-soft)">{event.notes}</p> : null}
            <div className="mt-6 flex flex-wrap gap-3">
              {event.directionsUrl ? (
                <a className="ss-btn" href={event.directionsUrl} target="_blank" rel="noopener noreferrer">
                  {COPY.directionsLabel}
                </a>
              ) : null}
              <a className="ss-btn" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">
                {COPY.calendarLabel}
              </a>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}

function Gallery({ photos, alt }: { photos: string[]; alt: string }) {
  // The first still is the big one; if the rest leave one alone on a row, it goes wide too.
  const lastWide = photos.length > 1 && (photos.length - 1) % 2 === 1;
  return (
    <Section>
      <Heading>{COPY.galleryHeading}</Heading>
      <div className="ss-case mt-12">
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {photos.map((src, i) => {
            const wide = i === 0 || (lastWide && i === photos.length - 1);
            return (
              <figure key={`${src}-${i}`} className={`ss-still ${wide ? "col-span-2" : ""}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={`${alt}, still ${i + 1}`} loading="lazy" decoding="async" className={`w-full object-cover ${wide ? "aspect-[3/2]" : "aspect-[4/5]"}`} />
              </figure>
            );
          })}
        </div>
      </div>
    </Section>
  );
}

function Rsvp({ model, preview }: { model: CinemaModel; preview: boolean }) {
  const first = model.events[0];
  return (
    <Section>
      <Heading>{COPY.rsvpHeading}</Heading>
      {model.rsvp.note ? <p className="mx-auto mt-5 max-w-[32ch] text-[1.06rem] leading-relaxed text-(--ss-cream-soft)">{model.rsvp.note}</p> : null}
      {model.rsvp.deadlineLabel ? (
        <p className="mt-2 text-[1rem] italic text-(--ss-brass-light)">
          {COPY.rsvpDeadlinePrefix} {model.rsvp.deadlineLabel}
        </p>
      ) : null}
      <div className="mt-10">
        {model.rsvp.open || preview ? (
          <TicketRsvp slug={model.slug} preview={preview} ticketNumber={model.ticketNumber} showDate={first?.shortDayLabel} showTime={model.showTimes[0]} />
        ) : (
          <p className="ss-closed-sign mx-auto">{COPY.rsvpClosed}</p>
        )}
      </div>
    </Section>
  );
}

/* The end-credits "special thanks" card: the role line in italic brass, the names rolling under it. */
function SpecialThanks({ model }: { model: CinemaModel }) {
  const names = model.compliments.names;
  return (
    <Section>
      <h2 className="text-[1.1rem] italic text-(--ss-brass-light)">{model.compliments.title}</h2>
      <span aria-hidden="true" className="mx-auto mt-4 block h-px w-12 bg-(--ss-brass)" />
      <ul className={`mx-auto mt-8 max-w-[38rem] ${names.length > 4 ? "sm:columns-2 sm:gap-x-10" : ""}`}>
        {names.map((name, i) => (
          <li key={`${name}-${i}`} className="ss-display break-inside-avoid pb-4 text-[clamp(1.2rem,5vw,1.4rem)] leading-snug text-balance text-(--ss-cream)">
            {name}
          </li>
        ))}
      </ul>
    </Section>
  );
}

function BoxOffice({ model }: { model: CinemaModel }) {
  return (
    <Section>
      <Heading>{COPY.contactsHeading}</Heading>
      <p className="mx-auto mt-4 max-w-[30ch] text-[1.04rem] text-(--ss-cream-soft)">{COPY.contactsLine}</p>
      <ul className="mt-10 flex flex-col items-center gap-6 sm:flex-row sm:flex-wrap sm:items-stretch sm:justify-center">
        {model.contacts.map((contact, i) => (
          <li key={`${contact.phone}-${i}`} className="ss-window">
            <p className="ss-display text-[1.4rem] leading-tight text-(--ss-cream)">{contact.name}</p>
            {contact.label ? <p className="mt-1 text-[0.98rem] italic text-(--ss-cream-soft)">{contact.label}</p> : null}
            <div className="mt-5 flex justify-center gap-3">
              <a className="ss-btn" href={contact.tel}>
                {COPY.call}
              </a>
              {contact.whatsapp ? (
                <a className="ss-btn" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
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

function Closing({ model }: { model: CinemaModel }) {
  return (
    <section className="flex flex-col items-center px-6 pb-20 pt-16 text-center">
      <Reel className="w-16" />
      <p className="ss-display mt-8 text-[clamp(2rem,9vw,2.8rem)] leading-tight text-(--ss-cream)" lang="hi-Latn">
        {COPY.closing}
      </p>
      <p className="mt-4 max-w-[30ch] text-[1.06rem] italic leading-relaxed text-(--ss-cream-soft)">{COPY.closingLine}</p>
      <p className="mt-6 text-[1.06rem] text-(--ss-brass-light)">
        {COPY.closingSignoff}, {model.billing}
      </p>
    </section>
  );
}
