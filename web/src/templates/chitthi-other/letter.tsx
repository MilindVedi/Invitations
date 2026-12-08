import type { CSSProperties, ReactNode } from "react";
import { COPY } from "./config";
import type { ChitthiModel } from "./model";
import { Cancellation, Postmark, Stamp } from "./ornaments";
import { OpenButton } from "./stage";

/**
 * The hero: the inland letter card. `letter(real)` renders the letter's
 * inside; the real one sits in flow (and sets the card's height), three more
 * copies sit inside the fold panels, each showing its third. The outside of
 * the top third is the address side with the stamp and postmark; the outside
 * of the bottom third carries the printed rule about enclosures.
 */
export function LetterCard({ model, folded, letter }: { model: ChitthiModel; folded: boolean; letter: (real: boolean) => ReactNode }) {
  return (
    <header className="ch-hero">
      <div className="ch-stage">
        <div className="ch-sheet">
          {letter(true)}
          {folded ? (
            <div className="ch-fold" aria-hidden="true">
              <div className="ch-panel ch-p0">
                <div className="ch-face ch-in">
                  <div className="ch-copy">{letter(false)}</div>
                </div>
                <div className="ch-face ch-out">
                  <AddressSide model={model} />
                </div>
              </div>
              <div className="ch-panel ch-p1">
                <div className="ch-face ch-in">
                  <div className="ch-copy">{letter(false)}</div>
                </div>
              </div>
              <div className="ch-panel ch-p2">
                <div className="ch-face ch-in">
                  <div className="ch-copy">{letter(false)}</div>
                </div>
                <div className="ch-face ch-out">
                  <BackSide />
                </div>
              </div>
            </div>
          ) : null}
          {folded ? <OpenButton /> : null}
        </div>
      </div>
    </header>
  );
}

function AddressSide({ model }: { model: ChitthiModel }) {
  const pin = (model.pincode ?? "").padEnd(6, " ").slice(0, 6).split("");
  return (
    <div className="ch-address">
      <div className="ch-address-top">
        <p className="ch-print ch-form-name">
          <span>{COPY.formName}</span>
          <span lang="hi">{COPY.formNameHi}</span>
        </p>
        <div className="ch-franking">
          <Stamp />
          {model.postmark ? (
            <>
              <Cancellation className="ch-cancel-hero" />
              <Postmark data={model.postmark} uid="ch-hero-pm" className="ch-postmark-hero" />
            </>
          ) : null}
        </div>
      </div>

      <div className="ch-to">
        <p className="ch-print ch-small">{COPY.to}</p>
        {COPY.addressee.map((line) => (
          <p key={line} className="ch-hand ch-addr-line">
            {line}
          </p>
        ))}
      </div>

      <div className="ch-from">
        <div className="min-w-0">
          <p className="ch-print ch-small">{COPY.from}</p>
          {model.sender ? <p className="ch-hand ch-from-name">{model.sender}</p> : null}
          {model.senderPlace ? <p className="ch-hand ch-from-place">{model.senderPlace}</p> : null}
        </div>
        <div className="ch-pin">
          <span className="ch-print ch-small">{COPY.pin}</span>
          <span className="ch-pin-boxes">
            {pin.map((digit, i) => (
              <span key={i} className="ch-pin-box ch-hand">
                {digit.trim()}
              </span>
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}

function BackSide() {
  return (
    <div className="ch-back">
      <p className="ch-print ch-small">{COPY.backNote}</p>
      <p className="ch-print ch-small" lang="hi">
        {COPY.backNoteHi}
      </p>
    </div>
  );
}

/** The inside of the letter. Written once per copy; only the real one is reachable. */
export function Letter({ model, real }: { model: ChitthiModel; real: boolean }) {
  const showHero = model.show("hero");
  const message = model.show("message") ? model.message : undefined;
  const signers = model.show("hosts") ? model.hosts : [];
  const ps = model.show("rsvp") && model.rsvp.enabled && model.rsvp.open && model.rsvp.deadlineLabel;
  const titleStyle = { "--len": model.titleLongest, "--chars": model.titleChars } as CSSProperties;

  return (
    <article
      className="ch-letter ch-paper"
      data-ch-letter={real ? "" : undefined}
      tabIndex={real ? -1 : undefined}
      aria-label={real ? model.title : undefined}
    >
      {showHero && model.invocation ? (
        <p className="ch-print ch-invocation" lang={model.invocationLang}>
          {model.invocation}
        </p>
      ) : null}
      <p className="ch-hand ch-salutation">{COPY.salutation}</p>

      {showHero ? (
        <>
          <p className="ch-body">{COPY.carries}</p>
          <h1 className="ch-hand ch-title" style={titleStyle}>
            {model.title}
          </h1>
          {model.subtitle ? <p className="ch-body ch-subtitle">{model.subtitle}</p> : null}
        </>
      ) : null}

      {message ? <p className="ch-body ch-message">{message}</p> : null}
      {showHero && model.whenWhere ? <p className="ch-body">{model.whenWhere}</p> : null}
      {showHero || message ? <p className="ch-body">{COPY.plea}</p> : null}

      <div className="ch-sign">
        <p className="ch-hand ch-signoff">{COPY.signoff}</p>
        {signers.length === 0 ? <p className="ch-hand ch-signer ch-signer-name">{COPY.signFallback}</p> : null}
        {signers.map((host, i) => (
          <div key={`${host.name}-${i}`} className="ch-signer">
            <p className="ch-hand ch-signer-name">{host.name}</p>
            {host.role ? <p className="ch-signer-role">{host.role}</p> : null}
          </div>
        ))}
      </div>

      {ps ? (
        <p className="ch-ps">
          <span className="ch-hand">{COPY.ps}</span> {COPY.psReply} {model.rsvp.deadlineLabel}.
        </p>
      ) : null}
    </article>
  );
}
