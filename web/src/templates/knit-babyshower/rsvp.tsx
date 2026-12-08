"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import { useRsvp, type RsvpResponse } from "@/components/site/use-rsvp";
import { COPY, EASE_OUT } from "./config";
import { StitchRow } from "./knit";

const ORDER: RsvpResponse[] = ["ATTENDING", "MAYBE", "NOT_ATTENDING"];

/**
 * The reply form: underlined fields and three answers, the chosen one marked
 * by a knitted V that pulls tight. Sending swaps the form for a thank-you.
 */
export function KnitRsvp({ slug, preview }: { slug: string; preview: boolean }) {
  const { state, error, submit, reset } = useRsvp(slug, { preview });
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [response, setResponse] = useState<RsvpResponse>("ATTENDING");
  const [guests, setGuests] = useState(1);
  const [note, setNote] = useState("");
  const id = useId();

  const swap = {
    initial: { opacity: 0, y: 8, filter: "blur(3px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    exit: { opacity: 0, y: -6, filter: "blur(3px)", transition: { duration: 0.18 } },
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {state === "done" ? (
        <motion.div key="thanks" {...swap} transition={{ duration: 0.45, ease: EASE_OUT }} className="flex flex-col items-start gap-2" role="status">
          <StitchRow count={5} className="kn-stitchrow-accent" />
          <p className="kn-display text-[1.6rem] leading-tight">
            {COPY.rsvpThanks}
            {name.trim() ? `, ${name.trim().split(/\s+/)[0]}` : ""}
          </p>
          <p className="max-w-[32ch] text-[1.06rem] leading-relaxed text-(--kn-ink-soft)">{COPY.rsvpThanksLine[response]}</p>
          <button type="button" className="kn-link mt-3" onClick={reset}>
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
          <div className="flex flex-col gap-1">
            <label htmlFor={`${id}-name`} className="kn-label">
              {COPY.rsvpName}
            </label>
            <input id={`${id}-name`} className="kn-input" required maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <fieldset className="flex flex-col">
            <legend className="kn-label mb-2">{COPY.rsvpChoiceLegend}</legend>
            {ORDER.map((option) => (
              <label key={option} className="kn-choice" data-checked={response === option}>
                <input
                  type="radio"
                  name={`${id}-response`}
                  value={option}
                  checked={response === option}
                  onChange={() => setResponse(option)}
                  className="kn-choice-input"
                />
                <svg className="kn-choice-mark" viewBox="0 0 10 10" aria-hidden="true" focusable="false">
                  <path d="M2.4 1.8L5 8.4L7.6 1.8" />
                </svg>
                <span className="text-[1.1rem]">{COPY.rsvpChoices[option]}</span>
              </label>
            ))}
          </fieldset>

          {response !== "NOT_ATTENDING" ? (
            <div className="flex items-center justify-between gap-4">
              <span id={`${id}-guests`} className="kn-label">
                {COPY.rsvpGuests}
              </span>
              <div className="flex items-center gap-1" role="group" aria-labelledby={`${id}-guests`}>
                <button
                  type="button"
                  className="kn-step"
                  onClick={() => setGuests((g) => Math.max(1, g - 1))}
                  aria-label={COPY.rsvpFewer}
                  disabled={guests <= 1}
                >
                  −
                </button>
                <output className="kn-display w-10 text-center text-[1.8rem] leading-none" aria-live="polite">
                  {guests}
                </output>
                <button
                  type="button"
                  className="kn-step"
                  onClick={() => setGuests((g) => Math.min(20, g + 1))}
                  aria-label={COPY.rsvpMore}
                  disabled={guests >= 20}
                >
                  +
                </button>
              </div>
            </div>
          ) : null}

          <div className="flex flex-col gap-1">
            <label htmlFor={`${id}-phone`} className="kn-label">
              {COPY.rsvpPhone}
            </label>
            <input
              id={`${id}-phone`}
              className="kn-input"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={32}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor={`${id}-note`} className="kn-label">
              {COPY.rsvpNote}
            </label>
            <textarea id={`${id}-note`} className="kn-input resize-none" rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
          </div>

          {state === "error" ? (
            <p className="kn-error" role="alert">
              {error}
            </p>
          ) : null}

          <button type="submit" className="kn-submit" disabled={state === "sending"}>
            {state === "sending" ? COPY.rsvpSending : COPY.rsvpSend}
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
