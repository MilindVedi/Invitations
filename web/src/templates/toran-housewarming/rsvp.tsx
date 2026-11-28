"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useRsvp, type RsvpResponse } from "@/components/site/use-rsvp";
import { COPY, EASE_OUT } from "./config";
import { Sprig } from "./ornaments";

const ORDER: RsvpResponse[] = ["ATTENDING", "MAYBE", "NOT_ATTENDING"];

/** The guest register: a ruled page by the door. */
export function ToranRsvp({ slug, preview }: { slug: string; preview: boolean }) {
  const { state, error, submit, reset } = useRsvp(slug, { preview });
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [response, setResponse] = useState<RsvpResponse>("ATTENDING");
  const [guests, setGuests] = useState(1);
  const [note, setNote] = useState("");

  const swap = {
    initial: { opacity: 0, y: 8, filter: "blur(4px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    exit: { opacity: 0, y: -6, filter: "blur(4px)", transition: { duration: 0.2 } },
  };

  return (
    <div className="tr-register">
      <AnimatePresence mode="wait" initial={false}>
        {state === "done" ? (
          <motion.div key="thanks" {...swap} transition={{ duration: 0.5, ease: EASE_OUT }} className="flex flex-col items-center gap-3 py-6 text-center" role="status">
            <Sprig className="w-20" />
            <p className="tr-display text-[2rem] leading-tight text-(--tr-ink)">
              {COPY.rsvpThanks}, {name.trim().split(/\s+/)[0]}
            </p>
            <p className="max-w-[26ch] text-[1.08rem] leading-relaxed text-(--tr-ink-soft)">{COPY.rsvpThanksLine[response]}</p>
            <button type="button" className="tr-btn tr-btn-quiet mt-3" onClick={reset}>
              {COPY.rsvpChange}
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            {...swap}
            transition={{ duration: 0.45, ease: EASE_OUT }}
            className="flex flex-col gap-6 text-left"
            onSubmit={(event) => {
              event.preventDefault();
              void submit({ name, phone, response, guestCount: guests, message: note });
            }}
          >
            <label className="flex flex-col gap-1">
              <span className="tr-label">{COPY.rsvpName}</span>
              <input className="tr-field" required maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
            </label>

            <fieldset className="flex flex-col gap-2">
              <legend className="tr-label mb-2">{COPY.rsvpReply}</legend>
              <div role="radiogroup" aria-label={COPY.rsvpReply} className="flex flex-col gap-2">
                {ORDER.map((option) => (
                  <button key={option} type="button" role="radio" aria-checked={response === option} className="tr-choice" onClick={() => setResponse(option)}>
                    <span className="tr-choice-mark" aria-hidden="true" />
                    <span>{COPY.rsvpChoices[option]}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            {response !== "NOT_ATTENDING" ? (
              <div className="flex items-center justify-between gap-4">
                <span className="tr-label" id="tr-guests">
                  {COPY.rsvpGuests}
                </span>
                <div className="flex items-center gap-2" aria-labelledby="tr-guests" role="group">
                  <button type="button" className="tr-btn tr-btn-round" onClick={() => setGuests((g) => Math.max(1, g - 1))} aria-label={COPY.rsvpFewer} disabled={guests <= 1}>
                    −
                  </button>
                  <output className="tr-display w-9 text-center text-[1.8rem] text-(--tr-ink)" aria-live="polite">
                    {guests}
                  </output>
                  <button type="button" className="tr-btn tr-btn-round" onClick={() => setGuests((g) => Math.min(20, g + 1))} aria-label={COPY.rsvpMore} disabled={guests >= 20}>
                    +
                  </button>
                </div>
              </div>
            ) : null}

            <label className="flex flex-col gap-1">
              <span className="tr-label">{COPY.rsvpPhone}</span>
              <input className="tr-field" type="tel" inputMode="tel" autoComplete="tel" maxLength={32} value={phone} onChange={(e) => setPhone(e.target.value)} />
            </label>

            <label className="flex flex-col gap-1">
              <span className="tr-label">{COPY.rsvpNote}</span>
              <textarea className="tr-field resize-none" rows={2} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
            </label>

            {state === "error" ? (
              <p className="text-[1rem] font-medium text-(--tr-kumkum)" role="alert">
                {error}
              </p>
            ) : null}

            <button type="submit" className="tr-btn tr-btn-primary w-full" disabled={state === "sending"}>
              {state === "sending" ? COPY.rsvpSending : COPY.rsvpSend}
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
