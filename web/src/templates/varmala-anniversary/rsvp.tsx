"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import { useRsvp, type RsvpResponse } from "@/components/site/use-rsvp";
import { COPY, EASE_OUT } from "./config";
import { Ladi } from "./flowers";

const ORDER: RsvpResponse[] = ["ATTENDING", "MAYBE", "NOT_ATTENDING"];

/**
 * The reply form: plain fields, three answers — the chosen one gets a flower
 * pinned to it. Sending swaps the form for a thank-you under a short ladi.
 */
export function VarmalaRsvp({ slug, preview, stringing }: { slug: string; preview: boolean; stringing: string }) {
  const { state, error, submit, reset } = useRsvp(slug, { preview });
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [response, setResponse] = useState<RsvpResponse>("ATTENDING");
  const [guests, setGuests] = useState(2);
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
        <motion.div key="thanks" {...swap} transition={{ duration: 0.45, ease: EASE_OUT }} className="flex flex-col items-center gap-3 text-center" role="status">
          <Ladi stringing={stringing} count={7} className="w-28" />
          <p className="vm-display text-[clamp(1.9rem,8vw,2.4rem)] leading-tight">
            {COPY.rsvpThanks}
            {name.trim() ? `, ${name.trim().split(/\s+/)[0]}` : ""}
          </p>
          <p className="max-w-[30ch] text-[1.06rem] leading-relaxed text-(--vm-ink-soft)">{COPY.rsvpThanksLine[response]}</p>
          <button type="button" className="vm-btn mt-2" onClick={reset}>
            {COPY.rsvpChange}
          </button>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          {...swap}
          transition={{ duration: 0.4, ease: EASE_OUT }}
          className="flex w-full flex-col gap-6 text-left"
          onSubmit={(event) => {
            event.preventDefault();
            void submit({ name: name.trim(), phone: phone.trim(), response, guestCount: guests, message: note.trim() });
          }}
        >
          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${id}-name`} className="vm-label">
              {COPY.rsvpName}
            </label>
            <input id={`${id}-name`} className="vm-input" required maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <fieldset className="flex flex-col gap-2">
            <legend className="vm-label mb-2">{COPY.rsvpChoiceLegend}</legend>
            {ORDER.map((option) => (
              <label key={option} className="vm-choice" data-checked={response === option}>
                <input
                  type="radio"
                  name={`${id}-response`}
                  value={option}
                  checked={response === option}
                  onChange={() => setResponse(option)}
                  className="vm-choice-input"
                />
                <svg viewBox="-10 -10 20 20" className="vm-choice-mark" aria-hidden="true" focusable="false">
                  <circle r="8.5" className="vm-choice-ring" />
                  <use href="#vm-f-genda" className="vm-choice-flower" />
                </svg>
                <span>{COPY.rsvpChoices[option]}</span>
              </label>
            ))}
          </fieldset>

          {response !== "NOT_ATTENDING" ? (
            <div className="flex items-center justify-between gap-4">
              <span id={`${id}-guests`} className="vm-label">
                {COPY.rsvpGuests}
              </span>
              <div className="flex items-center gap-2" role="group" aria-labelledby={`${id}-guests`}>
                <button type="button" className="vm-btn vm-round" onClick={() => setGuests((g) => Math.max(1, g - 1))} aria-label={COPY.rsvpFewer} disabled={guests <= 1}>
                  −
                </button>
                <output className="vm-display w-10 text-center text-[1.7rem] leading-none" aria-live="polite">
                  {guests}
                </output>
                <button type="button" className="vm-btn vm-round" onClick={() => setGuests((g) => Math.min(20, g + 1))} aria-label={COPY.rsvpMore} disabled={guests >= 20}>
                  +
                </button>
              </div>
            </div>
          ) : null}

          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${id}-phone`} className="vm-label">
              {COPY.rsvpPhone}
            </label>
            <input
              id={`${id}-phone`}
              className="vm-input"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={32}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${id}-note`} className="vm-label">
              {COPY.rsvpNote}
            </label>
            <textarea id={`${id}-note`} className="vm-input resize-none" rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
          </div>

          {state === "error" ? (
            <p className="vm-error" role="alert">
              {error}
            </p>
          ) : null}

          <button type="submit" className="vm-btn vm-btn-primary w-full" disabled={state === "sending"}>
            {state === "sending" ? COPY.rsvpSending : COPY.rsvpSend}
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
