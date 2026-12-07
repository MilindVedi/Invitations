"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import { useRsvp, type RsvpResponse } from "@/components/site/use-rsvp";
import { COPY, EASE_OUT } from "./config";
import { SmileySticker, Tick } from "./marks";

const ORDER: RsvpResponse[] = ["ATTENDING", "MAYBE", "NOT_ATTENDING"];

/**
 * The reply form, written on a lined page. The chosen answer gets a crayon
 * tick that draws itself in the box; sending swaps the form for a thank-you
 * with a smiley sticker.
 */
export function CrayonRsvp({ slug, preview, tick, sticker, wax }: { slug: string; preview: boolean; tick: string; sticker: string; wax: string }) {
  const { state, error, submit, reset } = useRsvp(slug, { preview });
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [response, setResponse] = useState<RsvpResponse>("ATTENDING");
  const [guests, setGuests] = useState(2);
  const [note, setNote] = useState("");
  const id = useId();

  const swap = {
    initial: { opacity: 0, y: 10, filter: "blur(4px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    exit: { opacity: 0, y: -6, filter: "blur(4px)", transition: { duration: 0.2 } },
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {state === "done" ? (
        <motion.div key="thanks" {...swap} transition={{ duration: 0.45, ease: EASE_OUT }} className="cr-thanks" role="status">
          <SmileySticker color={sticker} className="cr-thanks-sticker" rotate={-8} />
          <p className="cr-hand cr-thanks-title">
            {COPY.rsvpThanks}
            {name.trim() ? `, ${name.trim().split(/\s+/)[0]}!` : "!"}
          </p>
          <p className="cr-body">{COPY.rsvpThanksLine[response]}</p>
          <button type="button" className="cr-btn" onClick={reset}>
            {COPY.rsvpChange}
          </button>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          {...swap}
          transition={{ duration: 0.35, ease: EASE_OUT }}
          className="cr-form"
          onSubmit={(event) => {
            event.preventDefault();
            void submit({ name: name.trim(), phone: phone.trim(), response, guestCount: guests, message: note.trim() });
          }}
        >
          <div className="cr-field">
            <label htmlFor={`${id}-name`} className="cr-label">
              {COPY.rsvpName}
            </label>
            <input id={`${id}-name`} className="cr-input" required maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <fieldset className="cr-field">
            <legend className="cr-label cr-legend">{COPY.rsvpChoiceLegend}</legend>
            <div className="cr-choices">
              {ORDER.map((option) => (
                <label key={option} className="cr-choice" data-checked={response === option}>
                  <input
                    type="radio"
                    name={`${id}-response`}
                    value={option}
                    checked={response === option}
                    onChange={() => setResponse(option)}
                    className="cr-choice-input"
                  />
                  <span className="cr-choice-box" aria-hidden="true">
                    <Tick color={tick} wax={wax} />
                  </span>
                  <span>{COPY.rsvpChoices[option]}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {response !== "NOT_ATTENDING" ? (
            <div className="cr-guests">
              <span id={`${id}-guests`} className="cr-label">
                {COPY.rsvpGuests}
              </span>
              <div className="cr-stepper" role="group" aria-labelledby={`${id}-guests`}>
                <button type="button" className="cr-btn cr-round" onClick={() => setGuests((g) => Math.max(1, g - 1))} aria-label={COPY.rsvpFewer} disabled={guests <= 1}>
                  −
                </button>
                <output className="cr-hand cr-guests-num" aria-live="polite">
                  {guests}
                </output>
                <button type="button" className="cr-btn cr-round" onClick={() => setGuests((g) => Math.min(20, g + 1))} aria-label={COPY.rsvpMore} disabled={guests >= 20}>
                  +
                </button>
              </div>
            </div>
          ) : null}

          <div className="cr-field">
            <label htmlFor={`${id}-phone`} className="cr-label">
              {COPY.rsvpPhone}
            </label>
            <input
              id={`${id}-phone`}
              className="cr-input"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={32}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="cr-field">
            <label htmlFor={`${id}-note`} className="cr-label">
              {COPY.rsvpNote}
            </label>
            <textarea id={`${id}-note`} className="cr-input cr-textarea" rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
          </div>

          {state === "error" ? (
            <p className="cr-error" role="alert">
              {error}
            </p>
          ) : null}

          <button type="submit" className="cr-btn cr-btn-primary" disabled={state === "sending"}>
            {state === "sending" ? COPY.rsvpSending : COPY.rsvpSend}
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
