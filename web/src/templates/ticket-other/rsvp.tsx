"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useRsvp, type RsvpResponse } from "@/components/site/use-rsvp";
import { COPY, EASE_OUT } from "./config";

const ORDER: RsvpResponse[] = ["ATTENDING", "MAYBE", "NOT_ATTENDING"];

/** The reply form. The chosen answer is clipped, like the ticket in the hero. */
export function TicketRsvp({ slug, preview }: { slug: string; preview: boolean }) {
  const { state, error, submit, reset } = useRsvp(slug, { preview });
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [response, setResponse] = useState<RsvpResponse>("ATTENDING");
  const [guests, setGuests] = useState(1);
  const [note, setNote] = useState("");

  const swap = {
    initial: { opacity: 0, y: 8, filter: "blur(4px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    exit: { opacity: 0, filter: "blur(4px)", transition: { duration: 0.2 } },
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {state === "done" ? (
        <motion.div key="thanks" {...swap} transition={{ duration: 0.45, ease: EASE_OUT }} className="flex flex-col items-start gap-3" role="status">
          <p className="tk-h2">
            {COPY.rsvpThanks}
            {name.trim() ? `, ${name.trim().split(/\s+/)[0]}` : ""}
          </p>
          <p className="max-w-[30ch] text-[1.1rem] leading-relaxed text-(--tk-text-soft)">{COPY.rsvpThanksLine[response]}</p>
          <button type="button" className="tk-btn mt-3" onClick={reset}>
            {COPY.rsvpChange}
          </button>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          {...swap}
          transition={{ duration: 0.4, ease: EASE_OUT }}
          className="flex w-full max-w-[26rem] flex-col gap-7"
          onSubmit={(event) => {
            event.preventDefault();
            void submit({ name: name.trim(), phone: phone.trim(), response, guestCount: guests, message: note.trim() });
          }}
        >
          <label className="flex flex-col gap-1.5">
            <span className="tk-label">{COPY.rsvpName}</span>
            <input className="tk-field" required maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </label>

          <fieldset className="flex flex-col gap-2.5">
            <legend className="tk-label mb-2">{COPY.rsvpReplyLabel}</legend>
            {ORDER.map((option) => (
              <label key={option} className="tk-choice">
                <input type="radio" name="tk-reply" className="sr-only" checked={response === option} onChange={() => setResponse(option)} />
                <span className="text-[1.08rem]">{COPY.rsvpChoices[option]}</span>
                <span className="tk-choice-hole" aria-hidden="true" />
              </label>
            ))}
          </fieldset>

          {response !== "NOT_ATTENDING" ? (
            <div className="flex items-center justify-between gap-4">
              <span className="tk-label" id="tk-guests-label">
                {COPY.rsvpGuests}
              </span>
              <div className="flex items-center gap-2" role="group" aria-labelledby="tk-guests-label">
                <button type="button" className="tk-btn tk-step" onClick={() => setGuests((g) => Math.max(1, g - 1))} aria-label={COPY.rsvpFewer} disabled={guests <= 1}>
                  −
                </button>
                <output className="tk-print w-10 text-center text-[1.8rem] leading-none text-(--tk-text)" aria-live="polite">
                  {guests}
                </output>
                <button type="button" className="tk-btn tk-step" onClick={() => setGuests((g) => Math.min(20, g + 1))} aria-label={COPY.rsvpMore} disabled={guests >= 20}>
                  +
                </button>
              </div>
            </div>
          ) : null}

          <label className="flex flex-col gap-1.5">
            <span className="tk-label">{COPY.rsvpPhone}</span>
            <input className="tk-field" type="tel" inputMode="tel" autoComplete="tel" maxLength={32} value={phone} onChange={(e) => setPhone(e.target.value)} />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="tk-label">{COPY.rsvpNote}</span>
            <textarea className="tk-field resize-none" rows={2} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
          </label>

          {state === "error" ? (
            <p className="tk-error text-[1rem]" role="alert">
              {error}
            </p>
          ) : null}

          <button type="submit" className="tk-btn tk-btn-primary w-full" disabled={state === "sending"}>
            {state === "sending" ? COPY.rsvpSending : COPY.rsvpSend}
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
