"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import { useRsvp, type RsvpResponse } from "@/components/site/use-rsvp";
import { COPY, EASE_OUT } from "./config";

const ORDER: RsvpResponse[] = ["ATTENDING", "MAYBE", "NOT_ATTENDING"];

/**
 * The reply form: underlined fields and three answers, the chosen one marked
 * with a small kumkum dot. Sending swaps the form for धन्यवाद and a thank-you.
 */
export function GodhRsvp({ slug, preview }: { slug: string; preview: boolean }) {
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
    exit: {
      opacity: 0,
      y: -6,
      filter: "blur(3px)",
      transition: { duration: 0.18 },
    },
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {state === "done" ? (
        <motion.div key="thanks" {...swap} transition={{ duration: 0.45, ease: EASE_OUT }} className="flex flex-col items-start gap-2" role="status">
          <p lang="mr" className="gd-display text-[clamp(2.8rem,13vw,3.6rem)] leading-[1.2] text-(--gd-accent)">
            {COPY.rsvpThanksMr}
          </p>
          <p className="gd-display text-[1.6rem] leading-tight">
            {COPY.rsvpThanks}
            {name.trim() ? `, ${name.trim().split(/\s+/)[0]}` : ""}
          </p>
          <p className="max-w-[32ch] text-[1.06rem] leading-relaxed text-(--gd-ink-soft)">{COPY.rsvpThanksLine[response]}</p>
          <button type="button" className="gd-btn mt-3" onClick={reset}>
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
            void submit({
              name: name.trim(),
              phone: phone.trim(),
              response,
              guestCount: guests,
              message: note.trim(),
            });
          }}
        >
          <div className="flex flex-col gap-1">
            <label htmlFor={`${id}-name`} className="gd-label">
              {COPY.rsvpName}
            </label>
            <input id={`${id}-name`} className="gd-input" required maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <fieldset className="flex flex-col">
            <legend className="gd-label mb-2">{COPY.rsvpChoiceLegend}</legend>
            {ORDER.map((option) => (
              <label key={option} className="gd-choice" data-checked={response === option}>
                <input
                  type="radio"
                  name={`${id}-response`}
                  value={option}
                  checked={response === option}
                  onChange={() => setResponse(option)}
                  className="gd-choice-input"
                />
                <span className="gd-choice-mark" aria-hidden="true" />
                <span className="text-[1.1rem]">{COPY.rsvpChoices[option]}</span>
              </label>
            ))}
          </fieldset>

          {response !== "NOT_ATTENDING" ? (
            <div className="flex items-center justify-between gap-4">
              <span id={`${id}-guests`} className="gd-label">
                {COPY.rsvpGuests}
              </span>
              <div className="flex items-center gap-1" role="group" aria-labelledby={`${id}-guests`}>
                <button
                  type="button"
                  className="gd-step"
                  onClick={() => setGuests((g) => Math.max(1, g - 1))}
                  aria-label={COPY.rsvpFewer}
                  disabled={guests <= 1}
                >
                  −
                </button>
                <output className="gd-display w-10 text-center text-[1.8rem] leading-none" aria-live="polite">
                  {guests}
                </output>
                <button
                  type="button"
                  className="gd-step"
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
            <label htmlFor={`${id}-phone`} className="gd-label">
              {COPY.rsvpPhone}
            </label>
            <input
              id={`${id}-phone`}
              className="gd-input"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={32}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor={`${id}-note`} className="gd-label">
              {COPY.rsvpNote}
            </label>
            <textarea id={`${id}-note`} className="gd-input resize-none" rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
          </div>

          {state === "error" ? (
            <p className="gd-error" role="alert">
              {error}
            </p>
          ) : null}

          <button type="submit" className="gd-submit" disabled={state === "sending"}>
            {state === "sending" ? COPY.rsvpSending : COPY.rsvpSend}
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
