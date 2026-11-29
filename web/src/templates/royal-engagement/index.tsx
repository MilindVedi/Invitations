import type { CSSProperties, ReactNode } from "react";
import type { TemplateProps } from "../kit/types";
import { COPY, paletteFor, paletteVars } from "./config";
import { Countdown } from "./countdown";
import { EnvelopeGate } from "./envelope";
import { displayFont, textFont } from "./fonts";
import { JharokhaFrame } from "./frame";
import { Gallery } from "./gallery";
import { toRoyalModel, type RoyalEvent, type RoyalModel } from "./model";
import { BeadedRule, butiTile, FloweringPlant, GRAIN, Rosette, WaxSeal } from "./ornaments";
import { RoyalRsvp } from "./rsvp";
import { StoryPhoto, StoryThread } from "./story";
import "./royal.css";

/**
 * Jharokha — a royal Indian engagement invitation. See DESIGN.md for the
 * concept. All content comes from the site (model.ts); all template-level
 * choices from config.ts.
 */
export function RoyalEngagement({ site, preview = false, skipIntro = false }: TemplateProps) {
  const model = toRoyalModel(site);
  const palette = paletteFor(site.content.theme.palette);
  const rootStyle = {
    ...paletteVars(palette),
    "--rv-buti": butiTile(palette.zari, 0.13),
    "--rv-buti-strong": butiTile(palette.zari, 0.3),
    "--rv-grain": GRAIN,
  } as CSSProperties;

  return (
    <div className={`rv-root ${displayFont.variable} ${textFont.variable}`} style={rootStyle}>
      <EnvelopeGate
        skipIntro={skipIntro}
        couple={model.couple}
        title={model.title}
        initials={model.initials}
        invocation={model.invocation}
        subtitle={model.subtitle}
        invitedLine={COPY.envelopeInvited}
        hint={COPY.envelopeHint}
        openLabel={COPY.envelopeOpenLabel}
        rememberKey={preview ? null : `welcomeme.opened.${model.slug}`}
      >
        <div className="rv-stage">
          <article className="rv-card rv-paper">
            {model.show("hero") ? <Hero model={model} /> : null}
            {model.show("hosts") || model.show("message") ? <Blessings model={model} /> : null}
            {model.show("countdown") && model.countdown ? <CountdownBand model={model} /> : null}
            {model.show("story") && model.story.length > 0 ? <Story model={model} /> : null}
            {model.show("events") && model.events.length > 0 ? <Events events={model.events} /> : null}
            {model.show("gallery") && model.gallery.length > 0 ? (
              <Section>
                <Heading>{COPY.galleryHeading}</Heading>
                <div className="mt-14">
                  <Gallery photos={model.gallery} previousLabel={COPY.galleryPrevious} nextLabel={COPY.galleryNext} />
                </div>
              </Section>
            ) : null}
            {model.show("rsvp") && model.rsvp.enabled ? <Rsvp model={model} preview={preview} /> : null}
            {model.show("compliments") && model.compliments.names.length > 0 ? <Compliments model={model} /> : null}
            {model.show("contacts") && model.contacts.length > 0 ? <Contacts model={model} /> : null}
            <Closing model={model} />
          </article>
          <footer className="py-8 text-center">
            {/* The platform's own site — on a guest's subdomain, "/" would be this invitation. */}
            <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.com"} className="text-[0.85rem] italic text-rv-zari/80 underline-offset-4 hover:underline">
              {COPY.madeWith}
            </a>
          </footer>
        </div>
      </EnvelopeGate>
    </div>
  );
}

/* ------------------------------------------------------------------ pieces */

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

function Section({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`relative px-7 py-20 text-center sm:px-12 ${className}`}>{children}</section>;
}

function Heading({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-4">
      <h2 className="rv-display text-[clamp(2rem,9vw,2.6rem)] text-rv-ink">{children}</h2>
      <BeadedRule width={150} />
    </div>
  );
}

function Hero({ model }: { model: RoyalModel }) {
  return (
    <section className="rv-hero relative flex flex-col items-center px-6 pb-16 pt-16 text-center sm:pt-20">
      {model.invocation ? (
        <p className="rv-enter text-[1.12rem] tracking-[0.02em] text-rv-zari-deep" style={delay(250)}>
          {model.invocation}
        </p>
      ) : null}

      <div className="relative mt-12 flex w-full items-end justify-center">
        <FloweringPlant className="rv-hero-plant -mr-4 w-[22%] max-w-[7.5rem] translate-y-3" />
        {/* The shutters part on the photograph only, so the frame and finial stay whole. */}
        <div className="w-[min(56vw,18rem)]" style={delay(350)}>
          <JharokhaFrame
            src={model.cover}
            alt={model.couple ? `${model.couple[0]} and ${model.couple[1]}` : model.title}
            width={300}
            height={400}
            lobes={9}
            kenBurns
            eager
            className="w-full"
            windowClassName="rv-shutters"
          >
            <div className="rv-velvet grid h-full w-full place-items-center">
              {model.initials ? (
                <span className="rv-display text-[clamp(3rem,15vw,4.6rem)] text-rv-zari-light">
                  {model.initials[0]}
                  <span className="mx-2 inline-block align-middle">
                    <Rosette size={26} />
                  </span>
                  {model.initials[1]}
                </span>
              ) : (
                <FloweringPlant variant="thread" className="h-3/4" />
              )}
            </div>
          </JharokhaFrame>
        </div>
        <FloweringPlant mirrored className="rv-hero-plant -ml-4 w-[22%] max-w-[7.5rem] translate-y-3" />
      </div>

      <h1 className="mt-12 flex flex-col items-center gap-3">
        {model.couple ? (
          <>
            <span className="rv-name rv-display text-[clamp(3.2rem,15.5vw,5.6rem)] tracking-[0.01em] text-rv-ink" style={delay(800)}>
              {model.couple[0]}
            </span>
            <span className="rv-enter" style={delay(1050)} aria-hidden="true">
              <Rosette size={30} />
            </span>
            <span className="sr-only">and</span>
            <span className="rv-name rv-display text-[clamp(3.2rem,15.5vw,5.6rem)] tracking-[0.01em] text-rv-ink" style={delay(1150)}>
              {model.couple[1]}
            </span>
          </>
        ) : (
          <span className="rv-name rv-display text-[clamp(2.8rem,13vw,5rem)] text-rv-ink" style={delay(800)}>
            {model.title}
          </span>
        )}
      </h1>

      {model.subtitle ? (
        <p className="rv-enter mt-5 text-[1.3rem] italic text-rv-ink-soft" style={delay(1450)}>
          {model.subtitle}
        </p>
      ) : null}

      <div className="rv-enter mt-9" style={delay(1600)}>
        <BeadedRule width={200} />
      </div>

      {model.dateLine ? (
        <div className="rv-enter mt-7 flex flex-col items-center gap-1.5" style={delay(1700)}>
          <p className="text-[1.12rem] text-rv-ink">{model.dateLine}</p>
          {model.placeLine ? <p className="text-[1.05rem] italic text-rv-zari-deep">{model.placeLine}</p> : null}
        </div>
      ) : null}
    </section>
  );
}

function Blessings({ model }: { model: RoyalModel }) {
  const families = model.show("hosts") ? model.families : [];
  const message = model.show("message") ? model.message : undefined;
  if (families.length === 0 && !message) return null;

  return (
    <Section className="pt-6">
      {families.length > 0 ? (
        <>
          <p className="text-[1.12rem] italic text-rv-zari-deep">{COPY.blessingsHeading}</p>
          <div className="mt-8 flex flex-col items-center gap-7">
            {families.map((family, i) => (
              <div key={`${family.name}-${i}`} className="flex flex-col items-center gap-1.5">
                {i > 0 ? (
                  <span className="mb-5 block" aria-hidden="true">
                    <Rosette size={16} />
                  </span>
                ) : null}
                <p className="rv-display text-[1.45rem] leading-snug text-rv-ink">{family.name}</p>
                {family.role ? <p className="text-[0.98rem] italic text-rv-ink-soft">{family.role}</p> : null}
              </div>
            ))}
          </div>
        </>
      ) : null}
      {message ? <p className={`mx-auto max-w-[30ch] text-[1.15rem] leading-[1.8] text-rv-ink ${families.length ? "mt-12" : ""}`}>{message}</p> : null}
    </Section>
  );
}

function CountdownBand({ model }: { model: RoyalModel }) {
  const countdown = model.countdown!;
  const first = model.events.find((e) => e.startsAt === countdown.target);
  return (
    <section className="rv-band rv-velvet relative overflow-hidden px-6 py-24">
      <FloweringPlant variant="thread" className="pointer-events-none absolute -left-6 bottom-6 hidden h-60 opacity-50 sm:block" />
      <FloweringPlant variant="thread" mirrored className="pointer-events-none absolute -right-6 bottom-6 hidden h-60 opacity-50 sm:block" />
      <Countdown
        target={countdown.target}
        label={countdown.label}
        untilWord={COPY.countdownUntil}
        liveText={COPY.countdownLive}
        pastText={COPY.countdownPast}
        dateText={first ? `${first.dayLabel}, ${first.timeLabel.split(" – ")[0]}` : undefined}
      />
    </section>
  );
}

function Story({ model }: { model: RoyalModel }) {
  return (
    <Section>
      <Heading>{COPY.storyHeading}</Heading>
      <ol className="mt-6">
        {model.story.map((moment, i) => (
          <li key={`${moment.title}-${i}`} className="flex flex-col items-center">
            <StoryThread />
            <div className="mt-8 flex flex-col items-center gap-3">
              {moment.photo ? (
                <div className="mb-5">
                  <StoryPhoto src={moment.photo} alt={moment.title} />
                </div>
              ) : null}
              {moment.date ? <p className="text-[1rem] italic text-rv-zari-deep">{moment.date}</p> : null}
              <h3 className="rv-display text-[1.75rem] text-rv-ink">{moment.title}</h3>
              {moment.text ? <p className="max-w-[28ch] text-[1.1rem] leading-[1.75] text-rv-ink-soft">{moment.text}</p> : null}
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

function Events({ events }: { events: RoyalEvent[] }) {
  return (
    <Section>
      <Heading>{COPY.eventsHeading}</Heading>
      <div className="mt-16 flex flex-col gap-16">
        {events.map((event) => (
          <article key={event.id} className="rv-place px-6 pb-7 pt-10 text-left sm:px-9">
            <span className="absolute left-1/2 top-0 grid -translate-x-1/2 -translate-y-1/2 place-items-center bg-[color-mix(in_oklab,var(--rv-khadi)_55%,white)] px-2.5" aria-hidden="true">
              <Rosette size={26} />
            </span>
            <h3 className="rv-display text-center text-[1.85rem] text-rv-ink">{event.name}</h3>
            <dl className="mt-7 grid grid-cols-[4.2rem_1fr] gap-x-4 gap-y-4 text-[1.05rem] leading-snug">
              <dt className="pt-0.5 italic text-rv-ink-soft">When</dt>
              <dd className="text-rv-ink">
                {event.dayLabel}
                <br />
                <span className="text-rv-zari-deep">{event.timeLabel}</span>
              </dd>
              {event.venueName || event.address ? (
                <>
                  <dt className="pt-0.5 italic text-rv-ink-soft">Where</dt>
                  <dd className="text-rv-ink">
                    {event.venueName}
                    {event.address ? <span className="block text-[0.98rem] text-rv-ink-soft">{event.address}</span> : null}
                  </dd>
                </>
              ) : null}
              {event.dressCode ? (
                <>
                  <dt className="pt-0.5 italic text-rv-ink-soft">{COPY.dressCodeLabel}</dt>
                  <dd className="text-rv-ink">{event.dressCode}</dd>
                </>
              ) : null}
            </dl>
            {event.notes ? <p className="mt-5 text-[1rem] italic text-rv-ink-soft">{event.notes}</p> : null}
            <div className="mt-7 grid grid-cols-2 gap-3">
              {event.mapUrl ? (
                <a className="rv-btn w-full !px-2 text-[0.92rem]" href={event.mapUrl} target="_blank" rel="noopener noreferrer">
                  {COPY.mapsLabel}
                </a>
              ) : event.venueName || event.address ? (
                <a
                  className="rv-btn w-full !px-2 text-[0.92rem]"
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([event.venueName, event.address].filter(Boolean).join(", "))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {COPY.mapsLabel}
                </a>
              ) : null}
              <a className="rv-btn w-full !px-2 text-[0.92rem]" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">
                {COPY.calendarLabel}
              </a>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}

function Rsvp({ model, preview }: { model: RoyalModel; preview: boolean }) {
  return (
    <Section>
      <Heading>{COPY.rsvpHeading}</Heading>
      {model.rsvp.note ? <p className="mx-auto mt-6 max-w-[30ch] text-[1.08rem] leading-relaxed text-rv-ink-soft">{model.rsvp.note}</p> : null}
      {model.rsvp.deadlineLabel ? (
        <p className="mt-3 text-[1rem] italic text-rv-zari-deep">
          {COPY.rsvpDeadlinePrefix} {model.rsvp.deadlineLabel}
        </p>
      ) : null}
      <div className="mt-10">
        {model.rsvp.open || preview ? <RoyalRsvp slug={model.slug} preview={preview} /> : <p className="italic text-rv-ink-soft">{COPY.rsvpClosed}</p>}
      </div>
    </Section>
  );
}

function Compliments({ model }: { model: RoyalModel }) {
  const { title, names } = model.compliments;
  return (
    <Section className="pt-4">
      <h2 className="text-[1.12rem] italic text-rv-zari-deep">{title}</h2>
      <span className="mt-6 flex justify-center" aria-hidden="true">
        <Rosette size={16} />
      </span>
      {/* The card is narrow (~34rem), so one ceremonial column reads better than two cramped ones. */}
      <ul className="mx-auto mt-6 flex max-w-[26ch] flex-col items-center gap-3">
        {names.map((name, i) => (
          <li key={`${name}-${i}`} className="rv-display text-[1.25rem] leading-snug text-rv-ink">
            {name}
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Contacts({ model }: { model: RoyalModel }) {
  return (
    <Section className="pt-4">
      <p className="text-[1.12rem] italic text-rv-zari-deep">{COPY.contactsHeading}</p>
      <ul className="mt-7 flex flex-col items-center gap-6">
        {model.contacts.map((contact) => (
          <li key={contact.phone} className="flex flex-col items-center gap-2.5">
            <p className="rv-display text-[1.35rem] text-rv-ink">{contact.name}</p>
            {contact.label ? <p className="-mt-1.5 text-[0.95rem] italic text-rv-ink-soft">{contact.label}</p> : null}
            <div className="flex gap-3">
              <a className="rv-btn" href={contact.tel}>
                Call
              </a>
              {contact.whatsapp ? (
                <a className="rv-btn" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
                  WhatsApp
                </a>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Closing({ model }: { model: RoyalModel }) {
  return (
    <section className="flex flex-col items-center px-7 pb-24 pt-10 text-center">
      <WaxSeal initials={model.initials} idPrefix="rv-closing" className="w-24" />
      <p className="rv-display mt-8 max-w-[16ch] text-[clamp(1.7rem,7.5vw,2.2rem)] leading-tight text-rv-ink">{COPY.closing}</p>
      <p className="mt-5 text-[1.08rem] italic text-rv-ink-soft">
        {COPY.closingSignoff}, {model.couple ? `${model.couple[0]} & ${model.couple[1]}` : model.title}
      </p>
    </section>
  );
}
