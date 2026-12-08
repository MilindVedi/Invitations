"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import { useRsvp, type RsvpResponse } from "@/components/site/use-rsvp";
import { COPY } from "./config";

const ORDER: RsvpResponse[] = ["ATTENDING", "MAYBE", "NOT_ATTENDING"];
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

/**
 * The reply form. Each answer has a small glass ring for a radio mark; the
 * chosen one fills in like a bangle catching the light. Sending swaps the
 * form for a thank-you.
 */
export function ValaikappuRsvp({ slug, preview }: { slug: string; preview: boolean }) {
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
        <motion.div key="thanks" {...swap} transition={{ duration: 0.45, ease: EASE_OUT }} className="flex flex-col items-start gap-3" role="status">
          <span className="vk-band vk-band-short" aria-hidden="true" />
          <p className="vk-display mt-2 text-[clamp(1.9rem,8vw,2.4rem)] leading-tight">
            {COPY.rsvpThanks}
            {name.trim() ? `, ${name.trim().split(/\s+/)[0]}` : ""}
          </p>
          <p className="max-w-[30ch] text-[1.08rem] leading-relaxed text-(--vk-ink-soft)">{COPY.rsvpThanksLine[response]}</p>
          <button type="button" className="vk-btn mt-3" onClick={reset}>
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
            <label htmlFor={`${id}-name`} className="text-[1rem] text-(--vk-ink-soft)">
              {COPY.rsvpName}
            </label>
            <input id={`${id}-name`} className="vk-input" required maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <fieldset className="flex flex-col gap-2.5">
            <legend className="mb-2 text-[1rem] text-(--vk-ink-soft)">{COPY.rsvpChoiceLegend}</legend>
            {ORDER.map((option) => (
              <label key={option} className="vk-choice" data-checked={response === option}>
                <input
                  type="radio"
                  name={`${id}-response`}
                  value={option}
                  checked={response === option}
                  onChange={() => setResponse(option)}
                  className="vk-choice-input"
                />
                <span className="vk-choice-mark" aria-hidden="true" />
                <span className="relative text-[1.08rem]">{COPY.rsvpChoices[option]}</span>
              </label>
            ))}
          </fieldset>

          {response !== "NOT_ATTENDING" ? (
            <div className="flex items-center justify-between gap-4">
              <span id={`${id}-guests`} className="text-[1rem] text-(--vk-ink-soft)">
                {COPY.rsvpGuests}
              </span>
              <div className="flex items-center gap-2" role="group" aria-labelledby={`${id}-guests`}>
                <button
                  type="button"
                  className="vk-btn vk-round"
                  onClick={() => setGuests((g) => Math.max(1, g - 1))}
                  aria-label={COPY.rsvpFewer}
                  disabled={guests <= 1}
                >
                  −
                </button>
                <output className="vk-display w-10 text-center text-[1.7rem] leading-none" aria-live="polite">
                  {guests}
                </output>
                <button
                  type="button"
                  className="vk-btn vk-round"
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
            <label htmlFor={`${id}-phone`} className="text-[1rem] text-(--vk-ink-soft)">
              {COPY.rsvpPhone}
            </label>
            <input
              id={`${id}-phone`}
              className="vk-input"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={32}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor={`${id}-note`} className="text-[1rem] text-(--vk-ink-soft)">
              {COPY.rsvpNote}
            </label>
            <textarea id={`${id}-note`} className="vk-input resize-none" rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
          </div>

          {state === "error" ? (
            <p className="vk-error text-[1rem]" role="alert">
              {error}
            </p>
          ) : null}

          <button type="submit" className="vk-btn vk-btn-primary w-full" disabled={state === "sending"}>
            {state === "sending" ? COPY.rsvpSending : COPY.rsvpSend}
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
