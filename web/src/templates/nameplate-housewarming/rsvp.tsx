"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import { useRsvp, type RsvpResponse } from "@/components/site/use-rsvp";
import { COPY, EASE_OUT } from "./config";
import { BrushRule } from "./ornaments";

const ORDER: RsvpResponse[] = ["ATTENDING", "MAYBE", "NOT_ATTENDING"];

/** The reply form. Quiet on purpose: the plate is the page's one bold thing. */
export function NaamRsvp({ slug, preview }: { slug: string; preview: boolean }) {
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
          <p className="nm-display text-[2rem] leading-tight text-(--nm-ink)">
            {COPY.rsvpThanks}
            {name.trim() ? `, ${name.trim().split(/\s+/)[0]}` : ""}
          </p>
          <BrushRule className="text-(--nm-accent)" />
          <p className="max-w-[32ch] text-[1.06rem] leading-relaxed text-(--nm-ink-soft)">{COPY.rsvpThanksLine[response]}</p>
          <button type="button" className="nm-btn mt-2" onClick={reset}>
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
            <label htmlFor={`${id}-name`} className="text-(--nm-ink-soft)">
              {COPY.rsvpName}
            </label>
            <input id={`${id}-name`} className="nm-input" required maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <fieldset className="flex flex-col gap-2.5">
            <legend className="mb-2 text-(--nm-ink-soft)">{COPY.rsvpChoiceLegend}</legend>
            {ORDER.map((option) => (
              <label key={option} className="nm-choice" data-checked={response === option}>
                <input
                  type="radio"
                  name={`${id}-response`}
                  value={option}
                  checked={response === option}
                  onChange={() => setResponse(option)}
                  className="nm-choice-input"
                />
                <span className="nm-choice-mark" aria-hidden="true" />
                <span className="relative text-[1.06rem]">{COPY.rsvpChoices[option]}</span>
              </label>
            ))}
          </fieldset>

          {response !== "NOT_ATTENDING" ? (
            <div className="flex items-center justify-between gap-4">
              <span id={`${id}-guests`} className="text-(--nm-ink-soft)">
                {COPY.rsvpGuests}
              </span>
              <div className="flex items-center gap-2" role="group" aria-labelledby={`${id}-guests`}>
                <button type="button" className="nm-btn nm-round" onClick={() => setGuests((g) => Math.max(1, g - 1))} aria-label={COPY.rsvpFewer} disabled={guests <= 1}>
                  −
                </button>
                <output className="nm-num w-10 text-center text-[1.9rem] leading-none text-(--nm-ink)" aria-live="polite">
                  {guests}
                </output>
                <button type="button" className="nm-btn nm-round" onClick={() => setGuests((g) => Math.min(20, g + 1))} aria-label={COPY.rsvpMore} disabled={guests >= 20}>
                  +
                </button>
              </div>
            </div>
          ) : null}

          <div className="flex flex-col gap-2">
            <label htmlFor={`${id}-phone`} className="text-(--nm-ink-soft)">
              {COPY.rsvpPhone}
            </label>
            <input
              id={`${id}-phone`}
              className="nm-input"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={32}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor={`${id}-note`} className="text-(--nm-ink-soft)">
              {COPY.rsvpNote}
            </label>
            <textarea id={`${id}-note`} className="nm-input resize-none" rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
          </div>

          {state === "error" ? (
            <p className="nm-error" role="alert">
              {error}
            </p>
          ) : null}

          <button type="submit" className="nm-btn nm-btn-primary w-full" disabled={state === "sending"}>
            {state === "sending" ? COPY.rsvpSending : COPY.rsvpSend}
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
