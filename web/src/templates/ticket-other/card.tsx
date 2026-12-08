import type { CSSProperties } from "react";
import { COPY } from "./config";
import type { TicketModel } from "./model";

/**
 * The card ticket itself — Edmondson size proportions, printed in capitals as
 * real ones were (the only capitals in the template). The stamp and the
 * punched hole are separate layers so the booking sequence can add them.
 */
export function TicketCard({ model }: { model: TicketModel }) {
  const { stamp } = model;
  const journeyStyle = { "--w": model.journeyFit.word, "--n": model.journeyFit.total } as CSSProperties;
  const destStyle = { "--w": model.destinationFit.word, "--n": model.destinationFit.total } as CSSProperties;

  return (
    <div className="tk-card">
      <div className="tk-card-top">
        <span>{COPY.card.railway}</span>
        <span className="tk-card-class">{model.colours.className}</span>
        <span>
          {COPY.card.serialPrefix} {model.serial}
        </span>
      </div>

      <div className="tk-card-body">
        <div className="tk-card-route">
          <p className="tk-card-row">
            <span className="tk-card-label">{COPY.card.from}</span>
            <span className="tk-card-from">{COPY.card.fromHome}</span>
          </p>
          <p className="tk-card-row">
            <span className="tk-card-label">{COPY.card.to}</span>
            <span className="tk-card-to tk-fit" style={destStyle}>
              {model.destination}
            </span>
          </p>
        </div>

        <div className="tk-stamp" aria-label={stamp ? `${COPY.card.stampLabel}: ${stamp.day} ${stamp.month} ${stamp.year}, ${stamp.time}` : COPY.card.openDate}>
          {stamp ? (
            <>
              <span className="tk-stamp-date">
                {stamp.day} {stamp.month} {stamp.year}
              </span>
              <span className="tk-stamp-time">{stamp.time}</span>
            </>
          ) : (
            <span className="tk-stamp-time">{COPY.card.openDate}</span>
          )}
        </div>
      </div>

      <p className="tk-card-journey tk-fit" style={journeyStyle}>
        {model.journey}
      </p>

      <div className="tk-card-foot">
        <span>
          {COPY.card.fare} {COPY.card.fareValue}
        </span>
        <span>{COPY.card.admit}</span>
      </div>

      <span className="tk-hole" aria-hidden="true" />
    </div>
  );
}
