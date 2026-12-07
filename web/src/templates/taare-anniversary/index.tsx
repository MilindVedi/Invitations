import type { CSSProperties, ReactNode } from "react";
import { hashString } from "../kit/random";
import type { TemplateProps } from "../kit/types";
import { Chart } from "./chart";
import { COPY, paletteVars, TIMING } from "./config";
import { Countdown } from "./countdown";
import { displayFont, textFont } from "./fonts";
import { moonPath, toTaareModel, type TaareModel } from "./model";
import { MotionRoot } from "./motion-root";
import { TaareRsvp } from "./rsvp";
import { OpenButton, Sky } from "./sky";
import "./taare.css";

/**
 * Taare — "the sky on the night we married": an anniversary invitation set as
 * a printed star chart. See DESIGN.md. All content comes from the site
 * (model.ts); palettes, copy and timing from config.ts; the one moving moment
 * from sky.tsx and taare.css.
 */
export function TaareAnniversary({ site, preview = false, skipIntro = false }: TemplateProps) {
  const model = toTaareModel(site);
  const showHero = model.show("hero");
  const namesAt = model.constellation.end + TIMING.names;
  const rootStyle = { ...paletteVars(model.colours), "--ta-field-tile": model.fieldTile } as CSSProperties;

  return (
    <Sky
      gate={showHero && !skipIntro}
      settleMs={namesAt + TIMING.settle}
      className={`ta-root ${model.colours.light ? "ta-light" : ""} ${displayFont.variable} ${textFont.variable}`}
      style={rootStyle}
    >
      <MotionRoot>
        {showHero ? <Hero model={model} namesAt={namesAt} /> : null}

        <div className="ta-col">
          {showHero && model.cover ? (
            <figure className="ta-plate-frame ta-cover">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={model.cover} alt={model.displayNames} decoding="async" fetchPriority="high" />
            </figure>
          ) : null}
          {model.show("hosts") || model.show("message") ? <Message model={model} /> : null}
          {model.show("countdown") && model.countdown ? <CountdownSection model={model} /> : null}
          {model.show("story") && model.story.length > 0 ? <Story model={model} /> : null}
          {model.show("events") && model.events.length > 0 ? <Events model={model} /> : null}
          {model.show("gallery") && model.gallery.length > 0 ? <Gallery model={model} /> : null}
          {model.show("rsvp") && model.rsvp.enabled ? <Rsvp model={model} preview={preview} /> : null}
          {model.show("compliments") && model.compliments.names.length > 0 ? <Compliments model={model} /> : null}
          {model.show("contacts") && model.contacts.length > 0 ? <Contacts model={model} /> : null}
          <Closing model={model} />
          <footer className="ta-footer">
            {/* The platform's own site — on a guest's subdomain, "/" would be this invitation. */}
            <a href={process.env.NEXT_PUBLIC_SITE_URL ?? "https://welcomeme.in"} className="ta-made">
              {COPY.madeWith}
            </a>
          </footer>
        </div>
      </MotionRoot>
    </Sky>
  );
}

/* ------------------------------------------------------------------ pieces */

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

function Heading({ children }: { children: ReactNode }) {
  return (
    <div className="ta-heading">
      <svg viewBox="0 0 64 14" aria-hidden="true" className="ta-heading-mark">
        <path d="M3 10L22 4L40 9L60 3" />
        <circle cx="3" cy="10" r="2" />
        <circle cx="22" cy="4" r="2.4" />
        <circle cx="40" cy="9" r="1.8" />
        <circle cx="60" cy="3" r="2.8" />
      </svg>
      <h2 className="ta-display ta-h2">{children}</h2>
    </div>
  );
}

function Hero({ model, namesAt }: { model: TaareModel; namesAt: number }) {
  const [first, second] = model.names;
  const rows: { label: string; value: string }[] = [];
  if (model.coords) {
    rows.push({ label: COPY.lat, value: model.coords.lat });
    rows.push({ label: COPY.lon, value: model.coords.lon });
  }
  if (model.epoch) rows.push({ label: COPY.epoch, value: model.epoch });
  if (model.site) rows.push({ label: COPY.site, value: model.site });
  const chartLabel = COPY.chartLabel(model.constellation.label);

  return (
    <header className="ta-hero">
      {model.invocation ? <p className="ta-invocation">{model.invocation}</p> : null}
      <div className="ta-hero-grid">
        <div className="ta-chart-wrap">
          <Chart
            field={model.field}
            constellation={model.constellation}
            dateAngle={model.dateAngle}
            label={chartLabel}
            clipId={`ta-clip-${hashString(model.slug)}`}
          />
        </div>

        <div className="ta-hero-text">
          <p className="ta-display ta-plate">{model.plateLine}</p>
          <div className="ta-reveal">
            <h1 className="ta-names ta-after" style={{ ...delay(namesAt), "--len": model.longestWord } as CSSProperties} data-ta-names tabIndex={-1}>
              {second ? (
                <>
                  <span className="ta-name">{first}</span>
                  <span className="ta-amp" aria-hidden="true">
                    &amp;
                  </span>
                  <span className="sr-only"> {COPY.and} </span>
                  <span className="ta-name">{second}</span>
                </>
              ) : (
                <span className="ta-name">{first}</span>
              )}
            </h1>
            {model.subtitle ? (
              <p className="ta-subtitle ta-after" style={delay(namesAt + 180)}>
                {model.subtitle}
              </p>
            ) : null}
            <OpenButton label={COPY.open} />
          </div>
          {rows.length > 0 ? (
            <dl className="ta-legend">
              {rows.map((row) => (
                <div key={row.label} className="ta-legend-row">
                  <dt className="ta-display">{row.label}</dt>
                  <dd>{row.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
      </div>
    </header>
  );
}

function Message({ model }: { model: TaareModel }) {
  const family = model.show("hosts") ? model.family : [];
  const message = model.show("message") ? model.message : undefined;
  if (family.length === 0 && !message) return null;

  return (
    <section className="ta-section">
      {message ? <p className="ta-display ta-message">{message}</p> : null}
      {family.length > 0 ? (
        <div className={message ? "mt-10" : ""}>
          <p className="ta-display text-[1.15rem] italic text-(--ta-ink-soft)">{COPY.familiesHeading}</p>
          <ul className="mt-4 flex flex-col gap-4">
            {family.map((person, i) => (
              <li key={`${person.name}-${i}`}>
                <p className="ta-display text-[1.45rem] leading-[1.2] text-(--ta-ink)">{person.name}</p>
                {person.role ? <p className="text-[1rem] text-(--ta-ink-soft)">{person.role}</p> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

function CountdownSection({ model }: { model: TaareModel }) {
  const countdown = model.countdown!;
  const event = model.events.find((e) => e.startsAt === countdown.target);
  return (
    <section className="ta-section ta-band">
      <Countdown target={countdown.target} label={countdown.label} dateText={event ? `${event.dayLabel}, ${event.timeLabel.split(" – ")[0]}` : undefined} />
    </section>
  );
}

function Moon({ k }: { k: number }) {
  return (
    <svg viewBox="-16 -16 32 32" className="ta-moon" aria-hidden="true">
      <circle className="ta-moon-dark" r="13" />
      <path className="ta-moon-lit" d={moonPath(k, 13)} />
    </svg>
  );
}

function Story({ model }: { model: TaareModel }) {
  return (
    <section className="ta-section">
      <Heading>{COPY.storyHeading}</Heading>
      <ol className="ta-story">
        {model.story.map((moment, i) => (
          <li key={`${moment.title}-${i}`} className="ta-moment">
            <Moon k={model.phases[i]} />
            <div className="min-w-0">
              {moment.date ? <p className="ta-display text-[1.05rem] italic text-(--ta-star-text)">{moment.date}</p> : null}
              <h3 className="ta-display mt-0.5 text-[1.6rem] leading-[1.15] text-(--ta-ink)">{moment.title}</h3>
              {moment.text ? <p className="mt-2 max-w-[36ch] text-[1.06rem] leading-[1.6] text-(--ta-ink-soft)">{moment.text}</p> : null}
              {moment.photo ? (
                <figure className="ta-plate-frame ta-story-photo mt-5">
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

function Events({ model }: { model: TaareModel }) {
  return (
    <section className="ta-section">
      <Heading>{COPY.eventsHeading}</Heading>
      <div className="mt-9 flex flex-col gap-7">
        {model.events.map((event) => (
          <article key={event.id} className="ta-log">
            <h3 className="ta-display ta-log-title">{event.name}</h3>
            <dl className="ta-log-grid">
              <dt className="ta-display">{COPY.logDate}</dt>
              <dd>{event.dayLabel}</dd>
              <dt className="ta-display">{COPY.logTime}</dt>
              <dd>{event.timeLabel}</dd>
              {event.venueName || event.address ? (
                <>
                  <dt className="ta-display">{COPY.logSite}</dt>
                  <dd>
                    {event.venueName ? <span className="block font-medium text-(--ta-ink)">{event.venueName}</span> : null}
                    {event.address ? <span className="block text-(--ta-ink-soft)">{event.address}</span> : null}
                  </dd>
                </>
              ) : null}
              {event.dressCode ? (
                <>
                  <dt className="ta-display">{COPY.logDress}</dt>
                  <dd>{event.dressCode}</dd>
                </>
              ) : null}
              {event.notes ? (
                <>
                  <dt className="ta-display">{COPY.logNotes}</dt>
                  <dd className="text-(--ta-ink-soft)">{event.notes}</dd>
                </>
              ) : null}
            </dl>
            <div className="ta-log-actions">
              {event.directionsUrl ? (
                <a className="ta-btn" href={event.directionsUrl} target="_blank" rel="noopener noreferrer">
                  {COPY.directions}
                </a>
              ) : null}
              <a className="ta-btn" href={event.calendarUrl} target="_blank" rel="noopener noreferrer">
                {COPY.calendar}
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Gallery({ model }: { model: TaareModel }) {
  const count = model.gallery.length;
  return (
    <section className="ta-section">
      <Heading>{COPY.galleryHeading}</Heading>
      <ul className={`ta-gallery ${count % 2 === 1 ? "ta-gallery-odd" : ""}`}>
        {model.gallery.map((src, i) => (
          <li key={`${src}-${i}`} className="ta-plate-frame">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`Photo ${i + 1} of ${count}, ${model.displayNames}`} loading="lazy" decoding="async" />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Rsvp({ model, preview }: { model: TaareModel; preview: boolean }) {
  const open = model.rsvp.open || preview;
  return (
    <section className="ta-section" id="rsvp">
      <Heading>{COPY.rsvpHeading}</Heading>
      {model.rsvp.note ? <p className="mt-5 max-w-[36ch] text-[1.08rem] leading-relaxed text-(--ta-ink-soft)">{model.rsvp.note}</p> : null}
      {model.rsvp.deadlineLabel && open ? (
        <p className="ta-display mt-2 text-[1.1rem] italic text-(--ta-star-text)">
          {COPY.rsvpDeadlinePrefix} {model.rsvp.deadlineLabel}
        </p>
      ) : null}
      <div className="mt-8 max-w-[26rem]">
        {open ? <TaareRsvp slug={model.slug} preview={preview} /> : <p className="text-[1.08rem] text-(--ta-ink-soft)">{COPY.rsvpClosed}</p>}
      </div>
    </section>
  );
}

function Compliments({ model }: { model: TaareModel }) {
  const { title, names } = model.compliments;
  return (
    <section className="ta-section">
      <Heading>{title}</Heading>
      <ul className={`mt-8 ${names.length > 3 ? "sm:columns-2 sm:gap-x-10" : ""}`}>
        {names.map((name, i) => (
          <li key={`${name}-${i}`} className="ta-display break-inside-avoid pb-4 text-[1.3rem] leading-tight text-(--ta-ink)">
            {name}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Contacts({ model }: { model: TaareModel }) {
  return (
    <section className="ta-section">
      <Heading>{COPY.contactsHeading}</Heading>
      <ul className="mt-8 flex flex-col gap-7">
        {model.contacts.map((contact) => (
          <li key={`${contact.name}-${contact.phone}`} className="flex flex-col gap-3">
            <div>
              <p className="ta-display text-[1.35rem] leading-tight text-(--ta-ink)">{contact.name}</p>
              {contact.label ? <p className="text-[1rem] text-(--ta-ink-soft)">{contact.label}</p> : null}
            </div>
            <div className="flex flex-wrap gap-3">
              <a className="ta-btn" href={contact.tel}>
                {COPY.call}
              </a>
              {contact.whatsapp ? (
                <a className="ta-btn" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">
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

/** The constellation again, small and still, as the sign-off's seal. */
function Closing({ model }: { model: TaareModel }) {
  const { stars, segments } = model.constellation;
  const xs = stars.map((s) => s.x);
  const ys = stars.map((s) => s.y);
  const pad = 30;
  const box = `${Math.min(...xs) - pad} ${Math.min(...ys) - pad} ${Math.max(...xs) - Math.min(...xs) + pad * 2} ${Math.max(...ys) - Math.min(...ys) + pad * 2}`;
  return (
    <section className="ta-section ta-closing">
      <svg viewBox={box} className="ta-seal" aria-hidden="true">
        {segments.map((seg, i) => (
          <g key={i} transform={`translate(${seg.x.toFixed(1)} ${seg.y.toFixed(1)}) rotate(${seg.angle.toFixed(2)})`}>
            <rect x={0} y={-2.5} width={seg.len.toFixed(1)} height={5} rx={2.5} className="ta-seal-line" />
          </g>
        ))}
        {stars.map((s, i) => (
          <circle key={i} cx={s.x.toFixed(1)} cy={s.y.toFixed(1)} r={(s.hub ? 12 : s.r * 1.4).toFixed(1)} className="ta-seal-star" />
        ))}
      </svg>
      <p className="ta-display mt-6 text-[clamp(1.9rem,8vw,2.4rem)] leading-[1.15] text-balance text-(--ta-ink)">{COPY.closing}</p>
      <p className="mt-3 text-[1.05rem] text-(--ta-ink-soft)">
        {COPY.closingSignoff}, {model.displayNames}
      </p>
    </section>
  );
}
