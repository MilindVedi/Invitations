import type { CSSProperties, ReactNode } from "react";
import { Fragment } from "react";
import type { TemplateProps } from "../kit/types";
import { COPY, paletteFor, paletteVars } from "./config";
import { Countdown } from "./countdown";
import { displayFont, textFont } from "./fonts";
import { Gallery } from "./gallery";
import { KolamHero } from "./hero";
import { compactTime, langOf, toKolamModel, type KolamModel } from "./model";
import { KolamMotion } from "./motion-root";
import { buttaTile, FLOUR_GRAIN, JasmineString, KolamMark, korvaiTile, Lamp, Pulli, thoranamTile } from "./ornaments";
import { KolamRsvp } from "./rsvp";
import "./kolam.css";

/**
 * Kolam — a South Indian temple-town wedding. See DESIGN.md. All content
 * comes from the site (model.ts); every template-level choice from config.ts.
 */
export function KolamWedding({ site, preview = false, skipIntro = false }: TemplateProps) {
  const model = toKolamModel(site);
  const palette = paletteFor(model.palette);
  const rootStyle = {
    ...paletteVars(palette),
    "--kl-korvai-v": korvaiTile(palette, "vertical"),
    "--kl-korvai-h": korvaiTile(palette, "horizontal"),
    "--kl-butta": buttaTile(palette),
    "--kl-thoranam": thoranamTile(palette),
    "--kl-grain": FLOUR_GRAIN,
  } as CSSProperties;

  const silk: { key: string; node: ReactNode }[] = [];
  if ((model.show("hosts") && (model.sides || model.otherFamilies.length > 0)) || (model.show("message") && model.message)) {
    silk.push({ key: "families", node: <Families model={model} /> });
  }
  if (model.show("countdown") && model.countdown) silk.push({ key: "countdown", node: <CountdownSection model={model} /> });
  if (model.show("events") && model.events.length > 0) silk.push({ key: "events", node: <Events model={model} /> });
  if (model.show("story") && model.story.length > 0) silk.push({ key: "story", node: <Story model={model} /> });
  if (model.show("gallery") && model.gallery.length > 0) {
    silk.push({
      key: "gallery",
      node: (
        <section className="kl-section">
          <Heading>{COPY.galleryHeading}</Heading>
          <div className="mt-9">
            <Gallery photos={model.gallery} altPrefix={model.namesLine} />
          </div>
        </section>
      ),
    });
  }

  const showRsvp = model.show("rsvp") && model.rsvp.enabled;
  const showCompliments = model.show("compliments") && model.compliments.names.length > 0;
  const showContacts = model.show("contacts") && model.contacts.length > 0;

  return (
    <KolamMotion>
      <div className={`kl-root ${displayFont.variable} ${textFont.variable}`} style={rootStyle}>
        {model.show("hero") ? <Hero model={model} skipIntro={skipIntro} /> : null}

        <div className="kl-silk">
          <div className="kl-edge kl-edge-left" aria-hidden="true" />
          <div className="kl-edge kl-edge-right" aria-hidden="true" />
          <div className="kl-thoranam" aria-hidden="true" />
          <div className="kl-column">
            {silk.map((part, i) => (
              <Fragment key={part.key}>
                {i > 0 ? <JasmineString seed={i} className="mx-auto block w-[min(100%,17rem)]" /> : null}
                {part.node}
              </Fragment>
            ))}
            {silk.length === 0 ? <div className="h-24" /> : null}
          </div>
        </div>

        <div className="kl-pallu">
          <div className="kl-pallu-bands" aria-hidden="true" />
          <div className="kl-column">
            {showRsvp ? <Rsvp model={model} preview={preview} /> : null}
            {showCompliments ? <Compliments model={model} /> : null}
            {showContacts ? <Contacts model={model} /> : null}
            <Closing model={model} />
          </div>
          <footer className="pb-10 text-center">
            {/* The platform's own site — on a guest's subdomain, "/" would be this invitation. */}
            <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.com"} className="kl-made-with">
              {COPY.madeWith}
            </a>
          </footer>
        </div>
      </div>
    </KolamMotion>
  );
}

/* ------------------------------------------------------------------ pieces */

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

function Heading({ children }: { children: ReactNode }) {
  return <h2 className="kl-display kl-heading">{children}</h2>;
}

/** Longest word in the names — long names step down in size instead of breaking mid-word. */
function fitVar(names: string[]): CSSProperties {
  const longest = Math.max(8, ...names.flatMap((n) => n.split(/\s+/)).map((w) => Array.from(w).length));
  return { "--kl-fit": longest } as CSSProperties;
}

function Hero({ model, skipIntro }: { model: KolamModel; skipIntro: boolean }) {
  const featured = model.muhurtham ?? model.events[0];
  return (
    <KolamHero
      skipIntro={skipIntro}
      invocation={
        model.invocation ? (
          <p className="kl-display kl-invocation" lang={langOf(model.invocation)}>
            {model.invocation}
          </p>
        ) : undefined
      }
      windowContent={
        model.cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={model.cover} alt={model.namesLine} decoding="async" fetchPriority="high" />
        ) : (
          <div className="kl-window-empty">
            <Lamp className="h-[72%] w-auto" />
          </div>
        )
      }
    >
      <h1 className="kl-names" lang={langOf(model.namesLine)} style={fitVar(model.pair ?? [model.title])}>
        {model.pair ? (
          <>
            <span className="kl-after kl-name" style={delay(0)}>
              {model.pair[0]}
            </span>
            <span className="kl-after kl-amp" style={delay(120)} aria-hidden="true">
              &amp;
            </span>
            <span className="sr-only"> and </span>
            <span className="kl-after kl-name" style={delay(200)}>
              {model.pair[1]}
            </span>
          </>
        ) : (
          <span className="kl-after kl-name kl-name-single" style={delay(0)}>
            {model.title}
          </span>
        )}
      </h1>
      {model.subtitle ? (
        <p className="kl-after kl-subtitle" style={delay(380)}>
          {model.subtitle}
        </p>
      ) : null}
      {featured ? (
        <p className="kl-after kl-hero-when" style={delay(520)}>
          <span className="kl-hero-when-name">{featured.name}</span>
          <span>{featured.dayLabel}</span>
          <span>{compactTime(featured.timeLabel)}</span>
        </p>
      ) : null}
    </KolamHero>
  );
}

function Families({ model }: { model: KolamModel }) {
  const hosts = model.show("hosts");
  const sides = hosts ? model.sides : null;
  const others = hosts ? model.otherFamilies : [];
  const message = model.show("message") ? model.message : undefined;

  return (
    <section className="kl-section">
      {sides || others.length > 0 ? <p className="kl-display kl-lead">{COPY.blessingsHeading}</p> : null}
      {sides ? (
        <div className="mt-9 flex flex-col items-center gap-6">
          {sides.map((side, i) => (
            <Fragment key={side.name}>
              {i > 0 ? (
                <p className="kl-display kl-weds" aria-hidden="true">
                  {COPY.weds}
                </p>
              ) : null}
              <div className="flex flex-col items-center gap-1.5">
                <p className="kl-display kl-side-name" lang={langOf(side.name)}>
                  {side.name}
                </p>
                {side.parents.length > 0 ? (
                  <p className="kl-thread-soft max-w-[30ch] text-[1.02rem] leading-relaxed">
                    {side.relation} {side.parents.join(" and ")}
                  </p>
                ) : null}
              </div>
            </Fragment>
          ))}
        </div>
      ) : null}
      {others.length > 0 ? (
        <ul className={`flex flex-col items-center gap-5 ${sides ? "mt-10" : "mt-8"}`}>
          {others.map((family, i) => (
            <li key={`${family.name}-${i}`} className="flex flex-col items-center gap-1">
              <p className="kl-display text-[1.4rem] font-medium leading-snug" lang={langOf(family.name)}>
                {family.name}
              </p>
              {family.role ? <p className="kl-thread-soft text-[0.98rem]">{family.role}</p> : null}
            </li>
          ))}
        </ul>
      ) : null}
      {message ? (
        <p className={`kl-message mx-auto max-w-[32ch] ${sides || others.length ? "mt-11" : ""}`} lang={langOf(message)}>
          {message}
        </p>
      ) : null}
    </section>
  );
}

function CountdownSection({ model }: { model: KolamModel }) {
  const countdown = model.countdown!;
  const event = model.events.find((e) => e.startsAt === countdown.target);
  return (
    <section className="kl-section flex flex-col items-center">
      <Lamp className="mb-6 h-36 w-auto" />
      <Countdown target={countdown.target} label={countdown.label} dateText={event ? `${event.dayLabel}, ${event.timeLabel.split(" – ")[0]}` : undefined} />
    </section>
  );
}

function Events({ model }: { model: KolamModel }) {
  return (
    <section className="kl-section">
      <Heading>{COPY.eventsHeading}</Heading>
      <div className="mt-10 flex flex-col gap-8">
        {model.events.map((event) => {
          const featured = event.id === model.muhurtham?.id;
          return (
            <article key={event.id} className={`kl-event ${featured ? "kl-event-featured" : ""}`}>
              <h3 className="kl-display kl-event-name" lang={langOf(event.name)}>
                {event.name}
              </h3>
              {featured ? <p className="kl-display kl-event-window">{compactTime(event.timeLabel)}</p> : null}
              <dl className="kl-event-facts">
                <dt>{COPY.when}</dt>
                <dd>
                  {event.dayLabel}
                  {featured ? null : <span className="kl-zari-text block">{compactTime(event.timeLabel)}</span>}
                </dd>
                {event.venueName || event.address ? (
                  <>
                    <dt>{COPY.where}</dt>
                    <dd>
                      {event.venueName}
                      {event.address ? <span className="kl-thread-soft block text-[0.97rem]">{event.address}</span> : null}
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
              {event.notes ? <p className="kl-thread-soft mt-4 text-[1rem] leading-relaxed">{event.notes}</p> : null}
              <div className="mt-6 flex flex-wrap gap-2.5">
                {event.directionsUrl ? (
                  <a className="kl-btn" href={event.directionsUrl} target="_blank" rel="noopener noreferrer">
                    {COPY.directions}
                  </a>
                ) : null}
                <a className="kl-btn" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">
                  {COPY.calendar}
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function Story({ model }: { model: KolamModel }) {
  return (
    <section className="kl-section">
      <Heading>{COPY.storyHeading}</Heading>
      <ol className="kl-story mt-10 text-left">
        {model.story.map((moment, i) => (
          <li key={`${moment.title}-${i}`} className="kl-story-item">
            <Pulli className="kl-story-pulli" />
            <div className="flex flex-col gap-1.5">
              {moment.date ? <p className="kl-zari-text text-[0.98rem] font-medium">{moment.date}</p> : null}
              <h3 className="kl-display text-[1.6rem] font-semibold leading-tight">{moment.title}</h3>
              {moment.text ? <p className="kl-thread-soft text-[1.05rem] leading-relaxed">{moment.text}</p> : null}
              {moment.photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={moment.photo} alt={moment.title} loading="lazy" decoding="async" className="kl-story-photo" />
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Rsvp({ model, preview }: { model: KolamModel; preview: boolean }) {
  return (
    <section className="kl-section">
      <h2 className="kl-display kl-heading">{COPY.rsvpHeading}</h2>
      {model.rsvp.note ? <p className="kl-on-korvai-soft mx-auto mt-4 max-w-[32ch] text-[1.05rem] leading-relaxed">{model.rsvp.note}</p> : null}
      {model.rsvp.deadlineLabel && model.rsvp.open ? (
        <p className="mt-2 text-[1rem] font-medium">
          {COPY.rsvpDeadlinePrefix} {model.rsvp.deadlineLabel}
        </p>
      ) : null}
      <div className="mt-9">
        {model.rsvp.open ? <KolamRsvp slug={model.slug} preview={preview} /> : <p className="kl-on-korvai-soft text-[1.05rem]">{COPY.rsvpClosed}</p>}
      </div>
    </section>
  );
}

/** Families sending their wishes — on the pallu, in the contacts' voice, names only. */
function Compliments({ model }: { model: KolamModel }) {
  const { title, names } = model.compliments;
  return (
    <section className="kl-section">
      <h2 className="kl-display kl-lead" lang={langOf(title)}>
        {title}
      </h2>
      <ul className="mt-7 flex flex-col items-center gap-4">
        {names.map((name, i) => (
          <li key={`${name}-${i}`} className="kl-display max-w-[28ch] text-[1.35rem] font-medium leading-snug" lang={langOf(name)}>
            {name}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Contacts({ model }: { model: KolamModel }) {
  return (
    <section className="kl-section kl-contacts">
      <p className="kl-display kl-lead">{COPY.contactsHeading}</p>
      <ul className="mt-7 flex flex-col items-center gap-7">
        {model.contacts.map((contact, i) => (
          <li key={`${contact.phone}-${i}`} className="flex flex-col items-center gap-2">
            <p className="kl-display text-[1.4rem] font-semibold leading-tight">{contact.name}</p>
            {contact.label ? <p className="kl-on-korvai-soft -mt-1 text-[0.98rem]">{contact.label}</p> : null}
            <div className="mt-1 flex gap-2.5">
              <a className="kl-btn kl-btn-on-korvai" href={contact.tel}>
                {COPY.call}
              </a>
              {contact.whatsapp ? (
                <a className="kl-btn kl-btn-on-korvai" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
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

function Closing({ model }: { model: KolamModel }) {
  return (
    <section className="flex flex-col items-center px-2 pb-14 pt-12 text-center">
      <KolamMark className="kl-closing-mark h-28 w-auto" />
      <p className="kl-display mt-7 max-w-[17ch] text-[clamp(1.7rem,7.4vw,2.2rem)] font-medium leading-tight">{COPY.closing}</p>
      <p className="kl-on-korvai-soft mt-4 text-[1.08rem]" lang={langOf(model.namesLine)}>
        {model.namesLine}
      </p>
    </section>
  );
}
