"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import { useRsvp, type RsvpResponse } from "@/components/site/use-rsvp";
import { COPY, EASE_OUT } from "./config";
import { Ashrafi } from "./ornaments";

const ORDER: RsvpResponse[] = ["ATTENDING", "MAYBE", "NOT_ATTENDING"];

/**
 * The reply form. Choosing an answer weaves it in — the zari fill rises pick
 * by pick from the bottom, like the cloth on the loom (banarasi.css). Sending
 * swaps the form for a thank-you whose धन्यवाद is woven like the names.
 */
export function BanarasiRsvp({ slug, preview }: { slug: string; preview: boolean }) {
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
        <motion.div key="thanks" {...swap} transition={{ duration: 0.5, ease: EASE_OUT }} className="flex flex-col items-center gap-3 text-center" role="status">
          <Ashrafi size={52} />
          <p lang="hi" className="bn-zari bn-zari-in mt-2 text-[clamp(3rem,15vw,4.2rem)] leading-[1.25]">
            {COPY.rsvpThanksHi}
          </p>
          <p className="bn-display text-[1.6rem] leading-tight text-(--bn-ink)">
            {COPY.rsvpThanks}
            {name.trim() ? `, ${name.trim().split(/\s+/)[0]}` : ""}
          </p>
          <p className="max-w-[30ch] text-[1.12rem] leading-relaxed text-(--bn-ink-soft)">{COPY.rsvpThanksLine[response]}</p>
          <button type="button" className="bn-btn mt-3" onClick={reset}>
            {COPY.rsvpChange}
          </button>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          {...swap}
          transition={{ duration: 0.4, ease: EASE_OUT }}
          className="flex w-full flex-col gap-7 text-left"
          onSubmit={(event) => {
            event.preventDefault();
            void submit({ name: name.trim(), phone: phone.trim(), response, guestCount: guests, message: note.trim() });
          }}
        >
          <div className="flex flex-col gap-2">
            <label htmlFor={`${id}-name`} className="bn-label">
              {COPY.rsvpName}
            </label>
            <input
              id={`${id}-name`}
              className="bn-input"
              required
              maxLength={80}
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <fieldset className="flex flex-col gap-2.5">
            <legend className="bn-label mb-2">{COPY.rsvpChoiceLegend}</legend>
            {ORDER.map((option) => (
              <label key={option} className="bn-choice" data-checked={response === option}>
                <input
                  type="radio"
                  name={`${id}-response`}
                  value={option}
                  checked={response === option}
                  onChange={() => setResponse(option)}
                  className="bn-choice-input"
                />
                <span className="bn-choice-fill" aria-hidden="true" />
                <span className="bn-choice-mark" aria-hidden="true" />
                <span className="bn-choice-text relative text-[1.12rem]">{COPY.rsvpChoices[option]}</span>
              </label>
            ))}
          </fieldset>

          {response !== "NOT_ATTENDING" ? (
            <div className="flex items-center justify-between gap-4">
              <span id={`${id}-guests`} className="bn-label">
                {COPY.rsvpGuests}
              </span>
              <div className="flex items-center gap-2" role="group" aria-labelledby={`${id}-guests`}>
                <button
                  type="button"
                  className="bn-btn bn-round"
                  onClick={() => setGuests((g) => Math.max(1, g - 1))}
                  aria-label={COPY.rsvpFewer}
                  disabled={guests <= 1}
                >
                  −
                </button>
                <output className="bn-display w-10 text-center text-[1.8rem] leading-none text-(--bn-ink)" aria-live="polite">
                  {guests}
                </output>
                <button
                  type="button"
                  className="bn-btn bn-round"
                  onClick={() => setGuests((g) => Math.min(20, g + 1))}
                  aria-label={COPY.rsvpMore}
                  disabled={guests >= 20}
                >
                  +
                </button>
              </div>
            </div>
          ) : null}

          <div className="flex flex-col gap-2">
            <label htmlFor={`${id}-phone`} className="bn-label">
              {COPY.rsvpPhone}
            </label>
            <input
              id={`${id}-phone`}
              className="bn-input"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={32}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor={`${id}-note`} className="bn-label">
              {COPY.rsvpNote}
            </label>
            <textarea
              id={`${id}-note`}
              className="bn-input resize-none"
              rows={3}
              maxLength={1000}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          {state === "error" ? (
            <p className="bn-error text-[1.05rem]" role="alert">
              {error}
            </p>
          ) : null}

          <button type="submit" className="bn-btn bn-btn-primary w-full" disabled={state === "sending"}>
            {state === "sending" ? COPY.rsvpSending : COPY.rsvpSend}
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
