"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import { useRsvp, type RsvpResponse } from "@/components/site/use-rsvp";
import { COPY, EASE_OUT } from "./config";
import { Star } from "./ornaments";

const ORDER: RsvpResponse[] = ["ATTENDING", "MAYBE", "NOT_ATTENDING"];

/**
 * The reply form. Choosing an answer darns it in — the stitched fill sweeps
 * across in the needle's direction (phulkari.css). Sending swaps the form for
 * a thank-you whose ਧੰਨਵਾਦ is embroidered like the names.
 */
export function PhulkariRsvp({ slug, preview }: { slug: string; preview: boolean }) {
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
          <Star size={40} threads={["gold", "green"]} />
          <p lang="pa" className="pk-satin pk-sew pk-sew-ltr mt-2 text-[clamp(3rem,15vw,4.2rem)] leading-[1.15]">
            {COPY.rsvpThanksPa}
          </p>
          <p className="pk-display text-[1.6rem] leading-tight text-(--pk-ink)">
            {COPY.rsvpThanks}
            {name.trim() ? `, ${name.trim().split(/\s+/)[0]}` : ""}
          </p>
          <p className="max-w-[30ch] text-[1.08rem] leading-relaxed text-(--pk-ink-soft)">{COPY.rsvpThanksLine[response]}</p>
          <button type="button" className="pk-btn mt-3" onClick={reset}>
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
          <div className="flex flex-col gap-2">
            <label htmlFor={`${id}-name`} className="text-[1rem] text-(--pk-ink-soft)">
              {COPY.rsvpName}
            </label>
            <input
              id={`${id}-name`}
              className="pk-input"
              required
              maxLength={80}
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <fieldset className="flex flex-col gap-2.5">
            <legend className="mb-2 text-[1rem] text-(--pk-ink-soft)">{COPY.rsvpChoiceLegend}</legend>
            {ORDER.map((option) => (
              <label key={option} className="pk-choice" data-checked={response === option}>
                <input
                  type="radio"
                  name={`${id}-response`}
                  value={option}
                  checked={response === option}
                  onChange={() => setResponse(option)}
                  className="pk-choice-input"
                />
                <span className="pk-choice-fill" aria-hidden="true" />
                <span className="pk-choice-mark" aria-hidden="true" />
                <span className="relative text-[1.08rem]">{COPY.rsvpChoices[option]}</span>
              </label>
            ))}
          </fieldset>

          {response !== "NOT_ATTENDING" ? (
            <div className="flex items-center justify-between gap-4">
              <span id={`${id}-guests`} className="text-[1rem] text-(--pk-ink-soft)">
                {COPY.rsvpGuests}
              </span>
              <div className="flex items-center gap-2" role="group" aria-labelledby={`${id}-guests`}>
                <button
                  type="button"
                  className="pk-btn pk-round"
                  onClick={() => setGuests((g) => Math.max(1, g - 1))}
                  aria-label={COPY.rsvpFewer}
                  disabled={guests <= 1}
                >
                  −
                </button>
                <output className="pk-display w-10 text-center text-[1.8rem] leading-none text-(--pk-ink)" aria-live="polite">
                  {guests}
                </output>
                <button
                  type="button"
                  className="pk-btn pk-round"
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
            <label htmlFor={`${id}-phone`} className="text-[1rem] text-(--pk-ink-soft)">
              {COPY.rsvpPhone}
            </label>
            <input
              id={`${id}-phone`}
              className="pk-input"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={32}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor={`${id}-note`} className="text-[1rem] text-(--pk-ink-soft)">
              {COPY.rsvpNote}
            </label>
            <textarea
              id={`${id}-note`}
              className="pk-input resize-none"
              rows={3}
              maxLength={1000}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          {state === "error" ? (
            <p className="pk-error text-[1rem]" role="alert">
              {error}
            </p>
          ) : null}

          <button type="submit" className="pk-btn pk-btn-primary w-full" disabled={state === "sending"}>
            {state === "sending" ? COPY.rsvpSending : COPY.rsvpSend}
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
