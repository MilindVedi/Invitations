"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import { useRsvp, type RsvpResponse } from "@/components/site/use-rsvp";
import { COPY, EASE_OUT } from "./config";

const ORDER: RsvpResponse[] = ["ATTENDING", "MAYBE", "NOT_ATTENDING"];

/**
 * The reply form, set like the chart's legend: italic labels, hairline fields.
 * The chosen answer's marker fills like a star. Sending swaps the form for a
 * thank-you with one star added to a tiny chart.
 */
export function TaareRsvp({ slug, preview }: { slug: string; preview: boolean }) {
  const { state, error, submit, reset } = useRsvp(slug, { preview });
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [response, setResponse] = useState<RsvpResponse>("ATTENDING");
  const [guests, setGuests] = useState(1);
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
        <motion.div key="thanks" {...swap} transition={{ duration: 0.5, ease: EASE_OUT }} className="flex flex-col items-start gap-3" role="status">
          <svg viewBox="0 0 120 60" className="ta-thanks-chart" aria-hidden="true">
            <path className="ta-thanks-line" d="M8 48L34 22L60 38L86 14" />
            <circle className="ta-thanks-dim" cx="8" cy="48" r="2.4" />
            <circle className="ta-thanks-dim" cx="34" cy="22" r="3" />
            <circle className="ta-thanks-dim" cx="60" cy="38" r="2.6" />
            <circle className="ta-thanks-new" cx="86" cy="14" r="5" />
          </svg>
          <p className="ta-display text-[clamp(2.2rem,10vw,2.8rem)] leading-tight text-(--ta-ink)">
            {COPY.rsvpThanks}
            {name.trim() ? `, ${name.trim().split(/\s+/)[0]}` : ""}
          </p>
          <p className="max-w-[32ch] text-[1.08rem] leading-relaxed text-(--ta-ink-soft)">{COPY.rsvpThanksLine[response]}</p>
          <button type="button" className="ta-btn mt-3" onClick={reset}>
            {COPY.rsvpChange}
          </button>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          {...swap}
          transition={{ duration: 0.4, ease: EASE_OUT }}
          className="flex w-full flex-col gap-7"
          onSubmit={(event) => {
            event.preventDefault();
            void submit({ name: name.trim(), phone: phone.trim(), response, guestCount: guests, message: note.trim() });
          }}
        >
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${id}-name`} className="ta-label">
              {COPY.rsvpName}
            </label>
            <input id={`${id}-name`} className="ta-input" required maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <fieldset className="flex flex-col gap-2.5">
            <legend className="ta-label mb-2">{COPY.rsvpChoiceLegend}</legend>
            {ORDER.map((option) => (
              <label key={option} className="ta-choice" data-checked={response === option}>
                <input
                  type="radio"
                  name={`${id}-response`}
                  value={option}
                  checked={response === option}
                  onChange={() => setResponse(option)}
                  className="ta-choice-input"
                />
                <svg viewBox="-10 -10 20 20" className="ta-choice-mark" aria-hidden="true">
                  <circle className="ta-choice-ring" r="7.5" />
                  <path className="ta-choice-star" d="M0 -7L1.6 -1.6L7 0L1.6 1.6L0 7L-1.6 1.6L-7 0L-1.6 -1.6Z" />
                </svg>
                <span className="relative text-[1.08rem]">{COPY.rsvpChoices[option]}</span>
              </label>
            ))}
          </fieldset>

          {response !== "NOT_ATTENDING" ? (
            <div className="flex items-center justify-between gap-4">
              <span id={`${id}-guests`} className="ta-label">
                {COPY.rsvpGuests}
              </span>
              <div className="flex items-center gap-2" role="group" aria-labelledby={`${id}-guests`}>
                <button type="button" className="ta-btn ta-round" onClick={() => setGuests((g) => Math.max(1, g - 1))} aria-label={COPY.rsvpFewer} disabled={guests <= 1}>
                  −
                </button>
                <output className="ta-display w-10 text-center text-[1.9rem] leading-none text-(--ta-ink)" aria-live="polite">
                  {guests}
                </output>
                <button type="button" className="ta-btn ta-round" onClick={() => setGuests((g) => Math.min(20, g + 1))} aria-label={COPY.rsvpMore} disabled={guests >= 20}>
                  +
                </button>
              </div>
            </div>
          ) : null}

          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${id}-phone`} className="ta-label">
              {COPY.rsvpPhone}
            </label>
            <input
              id={`${id}-phone`}
              className="ta-input"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={32}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${id}-note`} className="ta-label">
              {COPY.rsvpNote}
            </label>
            <textarea id={`${id}-note`} className="ta-input resize-none" rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
          </div>

          {state === "error" ? (
            <p className="ta-error text-[1rem]" role="alert">
              {error}
            </p>
          ) : null}

          <button type="submit" className="ta-btn ta-btn-primary w-full" disabled={state === "sending"}>
            {state === "sending" ? COPY.rsvpSending : COPY.rsvpSend}
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
