"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import { useRsvp, type RsvpResponse } from "@/components/site/use-rsvp";
import { COPY, EASE_OUT } from "./config";

const ORDER: RsvpResponse[] = ["ATTENDING", "MAYBE", "NOT_ATTENDING"];

/**
 * The reply form, kept plain. The chosen answer gets a small punched dot,
 * like a key-tag's hole. Sending swaps the form for a thank-you.
 */
export function ChaabiRsvp({ slug, preview }: { slug: string; preview: boolean }) {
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
        <motion.div key="thanks" {...swap} transition={{ duration: 0.4, ease: EASE_OUT }} className="flex flex-col items-start gap-3" role="status">
          <p className="ck-display text-[clamp(2.4rem,11vw,3.2rem)] leading-[1.05] text-(--ck-ink)">
            {COPY.rsvpThanks}
            {name.trim() ? `, ${name.trim().split(/\s+/)[0]}` : ""}
          </p>
          <p className="max-w-[32ch] text-[1.08rem] leading-relaxed text-(--ck-ink-soft)">{COPY.rsvpThanksLine[response]}</p>
          <button type="button" className="ck-btn ck-btn-quiet mt-3" onClick={reset}>
            {COPY.rsvpChange}
          </button>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          {...swap}
          transition={{ duration: 0.35, ease: EASE_OUT }}
          className="flex w-full flex-col gap-7"
          onSubmit={(event) => {
            event.preventDefault();
            void submit({ name: name.trim(), phone: phone.trim(), response, guestCount: guests, message: note.trim() });
          }}
        >
          <div className="flex flex-col gap-2">
            <label htmlFor={`${id}-name`} className="text-[1rem] text-(--ck-ink-soft)">
              {COPY.rsvpName}
            </label>
            <input
              id={`${id}-name`}
              className="ck-input"
              required
              maxLength={80}
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <fieldset className="flex flex-col gap-2.5">
            <legend className="mb-2 text-[1rem] text-(--ck-ink-soft)">{COPY.rsvpChoiceLegend}</legend>
            {ORDER.map((option) => (
              <label key={option} className="ck-choice" data-checked={response === option}>
                <input
                  type="radio"
                  name={`${id}-response`}
                  value={option}
                  checked={response === option}
                  onChange={() => setResponse(option)}
                  className="ck-choice-input"
                />
                <span className="ck-choice-mark" aria-hidden="true" />
                <span className="text-[1.06rem]">{COPY.rsvpChoices[option]}</span>
              </label>
            ))}
          </fieldset>

          {response !== "NOT_ATTENDING" ? (
            <div className="flex items-center justify-between gap-4">
              <span id={`${id}-guests`} className="text-[1rem] text-(--ck-ink-soft)">
                {COPY.rsvpGuests}
              </span>
              <div className="flex items-center gap-2" role="group" aria-labelledby={`${id}-guests`}>
                <button
                  type="button"
                  className="ck-btn ck-btn-quiet ck-round"
                  onClick={() => setGuests((g) => Math.max(1, g - 1))}
                  aria-label={COPY.rsvpFewer}
                  disabled={guests <= 1}
                >
                  −
                </button>
                <output className="ck-display w-10 text-center text-[1.8rem] leading-none text-(--ck-ink)" aria-live="polite">
                  {guests}
                </output>
                <button
                  type="button"
                  className="ck-btn ck-btn-quiet ck-round"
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
            <label htmlFor={`${id}-phone`} className="text-[1rem] text-(--ck-ink-soft)">
              {COPY.rsvpPhone}
            </label>
            <input
              id={`${id}-phone`}
              className="ck-input"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={32}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor={`${id}-note`} className="text-[1rem] text-(--ck-ink-soft)">
              {COPY.rsvpNote}
            </label>
            <textarea
              id={`${id}-note`}
              className="ck-input resize-none"
              rows={3}
              maxLength={1000}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          {state === "error" ? (
            <p className="ck-error text-[1rem]" role="alert">
              {error}
            </p>
          ) : null}

          <button type="submit" className="ck-btn ck-btn-primary w-full" disabled={state === "sending"}>
            {state === "sending" ? COPY.rsvpSending : COPY.rsvpSend}
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
