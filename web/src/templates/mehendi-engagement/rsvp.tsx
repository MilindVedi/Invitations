"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import { useRsvp, type RsvpResponse } from "@/components/site/use-rsvp";
import { COPY, EASE_OUT } from "./config";
import { KeriMark, Lotus } from "./ornaments";

const ORDER: RsvpResponse[] = ["ATTENDING", "MAYBE", "NOT_ATTENDING"];

/**
 * The reply form. Each answer has a keri bullet that fills with fresh stain
 * when chosen; the thank-you state pipes a small lotus (the drawing, once more,
 * in answer to the guest).
 */
export function MehendiRsvp({ slug, preview }: { slug: string; preview: boolean }) {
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
    exit: { opacity: 0, y: -6, filter: "blur(4px)", transition: { duration: 0.22 } },
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {state === "done" ? (
        <motion.div key="thanks" {...swap} transition={{ duration: 0.55, ease: EASE_OUT }} className="mh-thanks" role="status">
          <Lotus draw className="mh-thanks-lotus" />
          <p className="mh-display text-[2rem] leading-tight text-(--mh-ink)">
            {COPY.rsvpThanks}
            {name.trim() ? `, ${name.trim().split(/\s+/)[0]}` : ""}
          </p>
          <p className="max-w-[28ch] text-(--mh-ink-soft)">{COPY.rsvpThanksLine[response]}</p>
          <button type="button" className="mh-btn mt-2" onClick={reset}>
            {COPY.rsvpChange}
          </button>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          {...swap}
          transition={{ duration: 0.45, ease: EASE_OUT }}
          className="flex w-full max-w-[26rem] flex-col gap-7"
          onSubmit={(event) => {
            event.preventDefault();
            void submit({ name: name.trim(), phone: phone.trim(), response, guestCount: guests, message: note.trim() });
          }}
        >
          <div className="mh-field">
            <label htmlFor={`${id}-name`}>{COPY.rsvpName}</label>
            <input id={`${id}-name`} required maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <fieldset className="flex flex-col gap-1">
            <legend className="mh-label mb-2">{COPY.rsvpReply}</legend>
            <div role="radiogroup" aria-label={COPY.rsvpReply} className="flex flex-col">
              {ORDER.map((option) => (
                <button key={option} type="button" role="radio" aria-checked={response === option} className="mh-choice" onClick={() => setResponse(option)}>
                  <KeriMark filled={response === option} className="mh-choice-keri" />
                  <span>{COPY.rsvpChoices[option]}</span>
                </button>
              ))}
            </div>
          </fieldset>

          {response !== "NOT_ATTENDING" ? (
            <div className="flex items-center justify-between gap-4">
              <span className="mh-label" id={`${id}-guests`}>
                {COPY.rsvpGuests}
              </span>
              <div className="flex items-center gap-2" role="group" aria-labelledby={`${id}-guests`}>
                <button type="button" className="mh-btn mh-btn-round" onClick={() => setGuests((g) => Math.max(1, g - 1))} aria-label={COPY.rsvpFewer} disabled={guests <= 1}>
                  −
                </button>
                <output className="mh-display w-10 text-center text-[1.8rem] text-(--mh-ink)" aria-live="polite">
                  {guests}
                </output>
                <button type="button" className="mh-btn mh-btn-round" onClick={() => setGuests((g) => Math.min(20, g + 1))} aria-label={COPY.rsvpMore} disabled={guests >= 20}>
                  +
                </button>
              </div>
            </div>
          ) : null}

          <div className="mh-field">
            <label htmlFor={`${id}-phone`}>{COPY.rsvpPhone}</label>
            <input id={`${id}-phone`} type="tel" inputMode="tel" autoComplete="tel" maxLength={32} value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>

          <div className="mh-field">
            <label htmlFor={`${id}-note`}>{COPY.rsvpNote}</label>
            <textarea id={`${id}-note`} rows={2} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
          </div>

          {state === "error" ? (
            <p className="mh-error" role="alert">
              {error}
            </p>
          ) : null}

          <button type="submit" className="mh-btn mh-btn-primary w-full" disabled={state === "sending"}>
            {state === "sending" ? COPY.rsvpSending : COPY.rsvpSend}
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
