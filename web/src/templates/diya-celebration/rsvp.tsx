"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useRsvp, type RsvpResponse } from "@/components/site/use-rsvp";
import { MiniDiya } from "./art";
import { COPY, EASE_OUT } from "./config";

const ORDER: RsvpResponse[] = ["ATTENDING", "MAYBE", "NOT_ATTENDING"];

/** The reply form. Each choice carries a small diya that lights when chosen. */
export function DiyaRsvp({ slug, preview }: { slug: string; preview: boolean }) {
  const { state, error, submit, reset } = useRsvp(slug, { preview });
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [response, setResponse] = useState<RsvpResponse>("ATTENDING");
  const [guests, setGuests] = useState(1);
  const [note, setNote] = useState("");

  const swap = {
    initial: { opacity: 0, filter: "blur(4px)" },
    animate: { opacity: 1, filter: "blur(0px)" },
    exit: { opacity: 0, filter: "blur(4px)", transition: { duration: 0.2 } },
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {state === "done" ? (
        <motion.div key="thanks" {...swap} transition={{ duration: 0.5, ease: EASE_OUT }} className="flex flex-col items-start gap-3" role="status">
          <MiniDiya flicker className="dy-thanks-diya h-16 w-auto" />
          <p className="dy-display text-[2.1rem] leading-tight text-(--dy-text)">
            {COPY.rsvpThanks}
            {name.trim() ? `, ${name.trim().split(/\s+/)[0]}` : ""}
          </p>
          <p className="max-w-[30ch] text-[1.1rem] leading-relaxed text-(--dy-text-soft)">{COPY.rsvpThanksLine[response]}</p>
          <button type="button" className="dy-btn mt-3" onClick={reset}>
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
            <span className="dy-label">{COPY.rsvpName}</span>
            <input className="dy-field" required maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </label>

          <fieldset className="flex flex-col gap-2">
            <legend className="dy-label mb-2">{COPY.rsvpReplyLabel}</legend>
            {ORDER.map((option) => (
              <label key={option} className="dy-choice">
                <input type="radio" name="dy-reply" className="sr-only" checked={response === option} onChange={() => setResponse(option)} />
                <MiniDiya lit={response === option} className="h-9 w-auto shrink-0" />
                <span className="text-[1.08rem]">{COPY.rsvpChoices[option]}</span>
              </label>
            ))}
          </fieldset>

          {response !== "NOT_ATTENDING" ? (
            <div className="flex items-center justify-between gap-4">
              <span className="dy-label" id="dy-guests-label">
                {COPY.rsvpGuests}
              </span>
              <div className="flex items-center gap-2" role="group" aria-labelledby="dy-guests-label">
                <button type="button" className="dy-btn dy-step" onClick={() => setGuests((g) => Math.max(1, g - 1))} aria-label={COPY.rsvpFewer} disabled={guests <= 1}>
                  −
                </button>
                <output className="dy-display w-10 text-center text-[1.8rem] text-(--dy-text)" aria-live="polite">
                  {guests}
                </output>
                <button type="button" className="dy-btn dy-step" onClick={() => setGuests((g) => Math.min(20, g + 1))} aria-label={COPY.rsvpMore} disabled={guests >= 20}>
                  +
                </button>
              </div>
            </div>
          ) : null}

          <label className="flex flex-col gap-1.5">
            <span className="dy-label">{COPY.rsvpPhone}</span>
            <input className="dy-field" type="tel" inputMode="tel" autoComplete="tel" maxLength={32} value={phone} onChange={(e) => setPhone(e.target.value)} />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="dy-label">{COPY.rsvpNote}</span>
            <textarea className="dy-field resize-none" rows={2} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
          </label>

          {state === "error" ? (
            <p className="dy-error text-[1rem]" role="alert">
              {error}
            </p>
          ) : null}

          <button type="submit" className="dy-btn dy-btn-primary w-full" disabled={state === "sending"}>
            {state === "sending" ? COPY.rsvpSending : COPY.rsvpSend}
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
