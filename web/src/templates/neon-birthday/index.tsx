import type { CSSProperties, ReactNode } from "react";
import type { KitEvent } from "../kit/model";
import { hashString } from "../kit/random";
import type { TemplateProps } from "../kit/types";
import { COPY, paletteFor, paletteVars } from "./config";
import { NeonCountdown } from "./countdown";
import { neonFont, textFont } from "./fonts";
import { NeonGallery } from "./gallery";
import { NeonHero } from "./hero";
import { toNeonModel, type NeonModel } from "./model";
import { brickTile, Clip, deckle, GRAIN, Tape } from "./ornaments";
import { NeonRsvp } from "./rsvp";
import { NeonShell } from "./shell";
import "./neon.css";

/**
 * Neon Night — a milestone birthday after dark. A custom neon sign on a
 * painted brick wall powers on (hero.tsx); the rest of the page is the party
 * flyer, the door list and the photo string on the same wall. See DESIGN.md.
 */
export function NeonBirthday({ site, preview = false, skipIntro = false }: TemplateProps) {
  const model = toNeonModel(site);
  const palette = paletteFor(model.palette);
  const seed = hashString(site.slug);
  const rootStyle = {
    ...paletteVars(palette),
    "--nn-brick": brickTile({ face: palette.wallDim, mortar: palette.mortar, seed }),
    "--nn-brick-lit": brickTile({ face: palette.wall, mortar: palette.mortarLit, seed, relief: 1.6 }),
    "--nn-grain": GRAIN,
  } as CSSProperties;

  const first = model.events[0];
  const startTime = (event: KitEvent) => event.timeLabel.split(" – ")[0];
  const honoree = model.honorees.join(" & ") || model.title;

  return (
    <NeonShell>
      <div className={`nn-root ${neonFont.variable} ${textFont.variable}`} style={rootStyle}>
        {model.show("hero") ? (
          <NeonHero
            title={model.title}
            signLines={model.signLines}
            nameSize={model.nameSize}
            milestone={model.milestone}
            milestoneSize={model.milestoneSize}
            invocation={model.invocation}
            invocationLang={model.invocationLang}
            subtitle={model.subtitle}
            dayLine={first?.dayLabel}
            timeLine={first ? (first.venueName ? `${startTime(first)} at ${first.venueName}` : startTime(first)) : undefined}
            skipIntro={skipIntro}
            rememberKey={preview ? null : `welcomeme.neon.${model.slug}`}
          />
        ) : null}

        <main className="nn-flyer">
          <Intro model={model} />
          {model.show("countdown") && model.countdown ? <CountdownBand model={model} /> : null}
          {model.show("events") && model.events.length > 0 ? <Events model={model} /> : null}
          {model.show("story") && model.story.length > 0 ? <Story model={model} /> : null}
          {model.show("gallery") && model.gallery.length > 0 ? (
            <section className="nn-section nn-section-bleed" aria-labelledby="nn-gallery">
              <div className="nn-column">
                <Heading id="nn-gallery">{COPY.galleryHeading}</Heading>
              </div>
              <div className="mt-6">
                <NeonGallery
                  photos={model.gallery}
                  tilts={model.gallery.map((_, i) => model.tilts(`g${i}`, 4))}
                  alt={honoree}
                  regionLabel={COPY.galleryRegion}
                  previousLabel={COPY.galleryPrevious}
                  nextLabel={COPY.galleryNext}
                />
              </div>
            </section>
          ) : null}
          {model.show("rsvp") && model.rsvp.enabled ? <Rsvp model={model} preview={preview} /> : null}
          {model.show("compliments") && model.compliments.names.length > 0 ? <Compliments model={model} /> : null}
          {model.show("contacts") && model.contacts.length > 0 ? <Contacts model={model} /> : null}
          <Closing honoree={honoree} />
        </main>

        <footer className="nn-footer">
          {/* The platform's own site — on a guest's subdomain, "/" would be this invitation. */}
          <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.com"}>{COPY.madeWith}</a>
        </footer>
      </div>
    </NeonShell>
  );
}

/* ------------------------------------------------------------------ pieces */

function Heading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="nn-display text-[clamp(2.1rem,9vw,3rem)] leading-[1.02] text-(--nn-text)">
      {children}
    </h2>
  );
}

function Print({ src, alt, tilt, eager = false, className = "" }: { src: string; alt: string; tilt: number; eager?: boolean; className?: string }) {
  return (
    <figure className={`nn-print ${className}`} style={{ rotate: `${tilt}deg` }}>
      <Tape className="nn-tape-l" />
      <Tape className="nn-tape-r" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" />
    </figure>
  );
}

function Intro({ model }: { model: NeonModel }) {
  const cover = model.show("hero") ? model.cover : undefined;
  const hosts = model.show("hosts") ? model.hosts : [];
  const message = model.show("message") ? model.message : undefined;
  if (!cover && hosts.length === 0 && !message) return null;
  const honoree = model.honorees.join(" & ") || model.title;

  return (
    <section className="nn-section nn-column nn-intro">
      {cover ? <Print src={cover} alt={honoree} tilt={-2.2} eager className="nn-intro-print" /> : null}
      <div className="nn-intro-words">
        {message ? <p className="text-[clamp(1.35rem,5.6vw,1.7rem)] font-light leading-[1.42] text-(--nn-text)">{message}</p> : null}
        {hosts.length > 0 ? (
          <div className={message ? "mt-10" : ""}>
            <p className="text-[0.98rem] font-medium text-(--nn-text-soft)">{COPY.hostedBy}</p>
            <ul className="mt-3 flex flex-col gap-3">
              {hosts.map((host, i) => (
                <li key={`${host.name}-${i}`}>
                  <span className="nn-display block text-[1.6rem] leading-tight text-(--nn-text)">{host.name}</span>
                  {host.role ? <span className="block text-[1rem] text-(--nn-text-soft)">{host.role}</span> : null}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function CountdownBand({ model }: { model: NeonModel }) {
  const countdown = model.countdown!;
  const event = model.events.find((e) => e.startsAt === countdown.target);
  return (
    <section className="nn-section nn-countdown">
      <NeonCountdown
        target={countdown.target}
        label={countdown.label}
        whenLine={event ? `${event.dayLabel}, ${event.timeLabel.split(" – ")[0]}` : undefined}
      />
    </section>
  );
}

function Events({ model }: { model: NeonModel }) {
  return (
    <section className="nn-section nn-column-wide" aria-labelledby="nn-events">
      <div className="nn-column !px-0">
        <Heading id="nn-events">{COPY.eventsHeading}</Heading>
      </div>
      <div className={`nn-posters ${model.events.length > 1 ? "nn-posters-many" : ""}`}>
        {model.events.map((event, i) => (
          <Poster key={event.id} event={event} alt={i % 2 === 1} tilt={model.tilts(`e${event.id}`, 1.4)} edge={deckle(hashString(event.id + model.slug))} />
        ))}
      </div>
    </section>
  );
}

function Poster({ event, alt, tilt, edge }: { event: KitEvent; alt: boolean; tilt: number; edge: string }) {
  return (
    <article className={`nn-poster ${alt ? "nn-poster-alt" : ""}`} style={{ rotate: `${tilt}deg` }}>
      <div className="nn-poster-sheet" style={{ clipPath: edge }}>
        <h3 className="nn-display text-[clamp(2.5rem,11.5vw,3.3rem)] leading-[0.95] text-(--nn-paper-ink)">{event.name}</h3>

        <div className="mt-6 flex items-start gap-4">
          <span className="nn-display -mt-2 text-[6.6rem] leading-[0.8] text-(--nn-paper-ink)" aria-hidden="true">
            {event.date.day}
          </span>
          <p className="flex flex-col pt-1 text-[1.06rem] leading-[1.35] text-(--nn-paper-ink)">
            <span className="sr-only">{event.dayLabel}</span>
            <span className="font-semibold" aria-hidden="true">
              {event.date.weekday}
            </span>
            <span aria-hidden="true">
              {event.date.month} {event.date.year}
            </span>
            <span className="mt-1.5 font-medium">{event.timeLabel}</span>
          </p>
        </div>

        {event.venueName || event.address ? (
          <div className="mt-6 border-t-[2.5px] border-(--nn-paper-ink) pt-4">
            {event.venueName ? <p className="text-[1.15rem] font-semibold leading-snug text-(--nn-paper-ink)">{event.venueName}</p> : null}
            {event.address ? <p className="mt-1 text-[1rem] leading-snug text-(--nn-paper-soft)">{event.address}</p> : null}
          </div>
        ) : null}

        {event.notes ? <p className="mt-4 text-[1rem] leading-relaxed text-(--nn-paper-soft)">{event.notes}</p> : null}

        <div className="mt-6 flex flex-wrap gap-2.5">
          {event.directionsUrl ? (
            <a className="nn-btn nn-btn-paper" href={event.directionsUrl} target="_blank" rel="noopener noreferrer">
              {COPY.directions}
            </a>
          ) : null}
          <a className="nn-btn nn-btn-paper" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">
            {COPY.calendar}
          </a>
        </div>
      </div>
      {event.dressCode ? (
        <p className="nn-sticker">
          <span className="block text-[0.82rem] font-medium">{COPY.dressCode}</span>
          <span className="block text-[1.02rem] font-semibold leading-tight">{event.dressCode}</span>
        </p>
      ) : null}
    </article>
  );
}

function Story({ model }: { model: NeonModel }) {
  return (
    <section className="nn-section nn-column nn-story" aria-labelledby="nn-story">
      <Heading id="nn-story">{model.storyHeading}</Heading>
      <ol className="mt-12 flex flex-col gap-14">
        {model.story.map((chapter, i) => (
          <li key={`${chapter.title}-${i}`} className="nn-chapter">
            <span className="nn-chapter-number" aria-hidden="true">
              {i + 1}
            </span>
            <div className="nn-chapter-body">
              {chapter.photo ? <Print src={chapter.photo} alt={chapter.title} tilt={model.tilts(`s${i}`, 2.2)} className="nn-chapter-print" /> : null}
              <div>
              {chapter.date ? <p className="text-[0.98rem] font-medium text-(--nn-tube-b)">{chapter.date}</p> : null}
              <h3 className="nn-display mt-1 text-[1.75rem] leading-tight text-(--nn-text)">{chapter.title}</h3>
              {chapter.text ? <p className="mt-2 max-w-[36ch] text-[1.06rem] leading-[1.6] text-(--nn-text-soft)">{chapter.text}</p> : null}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Rsvp({ model, preview }: { model: NeonModel; preview: boolean }) {
  const open = model.rsvp.open || preview;
  return (
    <section className="nn-section nn-column" aria-labelledby="nn-rsvp">
      <div className="nn-clipboard">
        <Clip />
        <div className="nn-list">
          <h2 id="nn-rsvp" className="nn-display text-[clamp(2.1rem,9vw,2.6rem)] leading-none text-(--nn-list-ink)">
            {open ? COPY.rsvpHeading : COPY.rsvpClosedHeading}
          </h2>
          {open ? (
            <>
              {model.rsvp.note || model.rsvp.deadlineLabel ? (
                <p className="mt-3 text-[1.02rem] leading-relaxed text-(--nn-list-soft)">
                  {model.rsvp.note}
                  {model.rsvp.note && model.rsvp.deadlineLabel ? " " : null}
                  {model.rsvp.deadlineLabel ? (
                    <span className="font-semibold text-(--nn-list-ink)">
                      {COPY.rsvpDeadlinePrefix} {model.rsvp.deadlineLabel}.
                    </span>
                  ) : null}
                </p>
              ) : null}
              <div className="mt-8">
                <NeonRsvp slug={model.slug} preview={preview} />
              </div>
            </>
          ) : (
            <p className="mt-4 text-[1.05rem] leading-relaxed text-(--nn-list-soft)">{COPY.rsvpClosed}</p>
          )}
        </div>
      </div>
    </section>
  );
}

/** Names only, set like "Hosted by" — a quiet list after the loud bits, not another neon headline. */
function Compliments({ model }: { model: NeonModel }) {
  const { title, names } = model.compliments;
  return (
    <section className="nn-section nn-column" aria-labelledby="nn-compliments">
      <h2 id="nn-compliments" className="text-[0.98rem] font-medium text-(--nn-text-soft)">
        {title}
      </h2>
      <ul className={`mt-3 grid gap-x-8 gap-y-3 ${names.length > 3 ? "sm:grid-cols-2" : ""}`}>
        {names.map((name, i) => (
          <li key={`${name}-${i}`} className="nn-display text-[1.6rem] leading-tight text-(--nn-text)">
            {name}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Contacts({ model }: { model: NeonModel }) {
  return (
    <section className="nn-section nn-column" aria-labelledby="nn-contacts">
      <Heading id="nn-contacts">{COPY.contactsHeading}</Heading>
      <ul className="mt-8 grid gap-8 sm:grid-cols-2">
        {model.contacts.map((contact, i) => (
          <li key={`${contact.phone}-${i}`} className="flex flex-col gap-3">
            <div>
              <p className="text-[1.15rem] font-semibold text-(--nn-text)">{contact.name}</p>
              {contact.label ? <p className="text-[1rem] text-(--nn-text-soft)">{contact.label}</p> : null}
            </div>
            <div className="flex gap-2.5">
              <a className="nn-btn nn-btn-wall" href={contact.tel}>
                {COPY.call}
              </a>
              {contact.whatsapp ? (
                <a className="nn-btn nn-btn-wall" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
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

function Closing({ honoree }: { honoree: string }) {
  return (
    <section className="nn-closing">
      <p className="nn-display nn-closing-line">{COPY.closing}</p>
      <p className="mt-5 text-[1.08rem] text-(--nn-text-soft)">
        {COPY.closingSignoff}, {honoree}
      </p>
    </section>
  );
}
