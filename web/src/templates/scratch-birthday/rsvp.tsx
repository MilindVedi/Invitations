"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import { useRsvp, type RsvpResponse } from "@/components/site/use-rsvp";
import { COPY } from "./config";

const ORDER: RsvpResponse[] = ["ATTENDING", "MAYBE", "NOT_ATTENDING"];
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

/**
 * The claim stub: a printed form with fill-in lines and tick boxes. Sending
 * swaps it for the same stub with a rubber "Claimed" stamp.
 */
export function ScratchRsvp({ slug, preview }: { slug: string; preview: boolean }) {
  const { state, error, submit, reset } = useRsvp(slug, { preview });
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [response, setResponse] = useState<RsvpResponse>("ATTENDING");
  const [guests, setGuests] = useState(1);
  const [note, setNote] = useState("");
  const id = useId();

  const swap = {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -6, transition: { duration: 0.18 } },
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {state === "done" ? (
        <motion.div key="thanks" {...swap} transition={{ duration: 0.35, ease: EASE_OUT }} className="relative flex flex-col items-start gap-2 py-2" role="status">
          <span className="sc-stamp sc-stamp-claim" aria-hidden="true">
            {COPY.rsvpStamp}
          </span>
          <p className="sc-display text-[2rem] leading-tight text-(--sc-paper-ink)">
            {COPY.rsvpThanks}
            {name.trim() ? `, ${name.trim().split(/\s+/)[0]}` : ""}
          </p>
          <p className="max-w-[30ch] text-[1.05rem] leading-relaxed text-(--sc-paper-soft)">{COPY.rsvpThanksLine[response]}</p>
          <button type="button" className="sc-btn sc-btn-paper mt-3" onClick={reset}>
            {COPY.rsvpChange}
          </button>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          {...swap}
          transition={{ duration: 0.3, ease: EASE_OUT }}
          className="flex w-full flex-col gap-6"
          onSubmit={(event) => {
            event.preventDefault();
            void submit({ name: name.trim(), phone: phone.trim(), response, guestCount: guests, message: note.trim() });
          }}
        >
          <div className="flex flex-col gap-1">
            <label htmlFor={`${id}-name`} className="sc-field-label">
              {COPY.rsvpName}
            </label>
            <input id={`${id}-name`} className="sc-input" required maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <fieldset className="flex flex-col gap-2">
            <legend className="sc-field-label mb-2">{COPY.rsvpChoiceLegend}</legend>
            {ORDER.map((option) => (
              <label key={option} className="sc-tick" data-checked={response === option}>
                <input
                  type="radio"
                  name={`${id}-response`}
                  value={option}
                  checked={response === option}
                  onChange={() => setResponse(option)}
                  className="sc-tick-input"
                />
                <span className="sc-tick-box" aria-hidden="true">
                  <svg viewBox="0 0 20 20" className="sc-tick-mark">
                    <path d="M3.5 10.5 L8 15 L16.5 4.5" />
                  </svg>
                </span>
                <span className="text-[1.06rem]">{COPY.rsvpChoices[option]}</span>
              </label>
            ))}
          </fieldset>

          {response !== "NOT_ATTENDING" ? (
            <div className="flex items-center justify-between gap-4">
              <span id={`${id}-guests`} className="sc-field-label">
                {COPY.rsvpGuests}
              </span>
              <div className="flex items-center gap-2" role="group" aria-labelledby={`${id}-guests`}>
                <button type="button" className="sc-btn sc-btn-paper sc-round" onClick={() => setGuests((g) => Math.max(1, g - 1))} aria-label={COPY.rsvpFewer} disabled={guests <= 1}>
                  −
                </button>
                <output className="sc-display w-10 text-center text-[2rem] leading-none text-(--sc-paper-ink)" aria-live="polite">
                  {guests}
                </output>
                <button type="button" className="sc-btn sc-btn-paper sc-round" onClick={() => setGuests((g) => Math.min(20, g + 1))} aria-label={COPY.rsvpMore} disabled={guests >= 20}>
                  +
                </button>
              </div>
            </div>
          ) : null}

          <div className="flex flex-col gap-1">
            <label htmlFor={`${id}-phone`} className="sc-field-label">
              {COPY.rsvpPhone}
            </label>
            <input id={`${id}-phone`} className="sc-input" type="tel" inputMode="tel" autoComplete="tel" maxLength={32} value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor={`${id}-note`} className="sc-field-label">
              {COPY.rsvpNote}
            </label>
            <textarea id={`${id}-note`} className="sc-input sc-lines resize-none" rows={2} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
          </div>

          {state === "error" ? (
            <p className="text-[1rem] font-semibold text-(--sc-stamp)" role="alert">
              {error}
            </p>
          ) : null}

          <button type="submit" className="sc-btn sc-btn-ink w-full" disabled={state === "sending"}>
            {state === "sending" ? COPY.rsvpSending : COPY.rsvpSend}
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
