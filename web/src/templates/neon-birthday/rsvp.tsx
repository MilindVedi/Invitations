"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import { useRsvp, type RsvpResponse } from "@/components/site/use-rsvp";
import { COPY, EASE_OUT } from "./config";
import { Tick } from "./ornaments";

const ORDER: RsvpResponse[] = ["ATTENDING", "MAYBE", "NOT_ATTENDING"];

/**
 * "Get on the list": the form is written on the door list. Choosing a reply
 * ticks its box and drags a highlighter through it; the thank-you writes the
 * guest's name on the list with the same highlighter.
 */
export function NeonRsvp({ slug, preview }: { slug: string; preview: boolean }) {
  const { state, error, submit, reset } = useRsvp(slug, { preview });
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [response, setResponse] = useState<RsvpResponse>("ATTENDING");
  const [guests, setGuests] = useState(1);
  const [note, setNote] = useState("");
  const id = useId();

  const swap = {
    initial: { opacity: 0, y: 8, filter: "blur(3px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    exit: { opacity: 0, y: -6, filter: "blur(3px)", transition: { duration: 0.2 } },
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {state === "done" ? (
        <motion.div key="thanks" {...swap} transition={{ duration: 0.45, ease: EASE_OUT }} role="status" className="flex flex-col items-start">
          <p className="nn-display text-[2.2rem] leading-none text-(--nn-list-ink)">{COPY.rsvpThanks[response]}</p>
          <p className="mt-6 flex items-center gap-3">
            <Tick className="nn-thanks-tick h-7 w-7 shrink-0 text-(--nn-list-ink)" />
            <span className="nn-mark nn-display text-[1.75rem] leading-tight text-(--nn-list-ink)" data-on="true">
              <span className="nn-mark-ink" aria-hidden="true" />
              <span className="relative">
                {name.trim()}
                {response !== "NOT_ATTENDING" && guests > 1 ? <span className="ml-2 text-[0.8em]">+{guests - 1}</span> : null}
              </span>
            </span>
          </p>
          <p className="mt-5 max-w-[30ch] text-[1.05rem] leading-relaxed text-(--nn-list-soft)">{COPY.rsvpThanksLine[response]}</p>
          <button type="button" className="nn-btn nn-btn-list mt-7" onClick={reset}>
            {COPY.rsvpChange}
          </button>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          {...swap}
          transition={{ duration: 0.4, ease: EASE_OUT }}
          className="flex flex-col gap-7"
          onSubmit={(event) => {
            event.preventDefault();
            // Read the fields themselves too: anything typed before hydration is in the DOM, not in state.
            const data = new FormData(event.currentTarget);
            const field = (key: string, fallback: string) => String(data.get(key) ?? fallback).trim();
            const finalName = field("name", name);
            setName(finalName);
            void submit({ name: finalName, phone: field("phone", phone), response, guestCount: guests, message: field("note", note) });
          }}
        >
          <label className="flex flex-col gap-1.5">
            <span className="nn-label">{COPY.rsvpName}</span>
            <input className="nn-field" name="name" required maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </label>

          <div role="radiogroup" aria-labelledby={`${id}-reply`} className="flex flex-col gap-1">
            <span id={`${id}-reply`} className="nn-label mb-1">
              {COPY.rsvpReply}
            </span>
            {ORDER.map((option) => (
              <button key={option} type="button" role="radio" aria-checked={response === option} className="nn-choice" onClick={() => setResponse(option)}>
                <span className="nn-box">
                  <Tick className="nn-box-tick" />
                </span>
                <span className="nn-mark" data-on={response === option}>
                  <span className="nn-mark-ink" aria-hidden="true" />
                  <span className="relative">{COPY.rsvpChoices[option]}</span>
                </span>
              </button>
            ))}
          </div>

          {response !== "NOT_ATTENDING" ? (
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <span className="nn-label" id={`${id}-guests`}>
                {COPY.rsvpGuests}
              </span>
              <div className="flex items-center gap-2" role="group" aria-labelledby={`${id}-guests`}>
                <button type="button" className="nn-btn nn-btn-list nn-btn-round" onClick={() => setGuests((g) => Math.max(1, g - 1))} aria-label={COPY.rsvpFewer} disabled={guests <= 1}>
                  −
                </button>
                <output className="nn-display w-10 text-center text-[1.9rem] leading-none text-(--nn-list-ink)" aria-live="polite">
                  {guests}
                </output>
                <button type="button" className="nn-btn nn-btn-list nn-btn-round" onClick={() => setGuests((g) => Math.min(20, g + 1))} aria-label={COPY.rsvpMore} disabled={guests >= 20}>
                  +
                </button>
              </div>
            </div>
          ) : null}

          <label className="flex flex-col gap-1.5">
            <span className="nn-label">{COPY.rsvpPhone}</span>
            <input className="nn-field" name="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={32} value={phone} onChange={(e) => setPhone(e.target.value)} />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="nn-label">{COPY.rsvpNote}</span>
            <textarea className="nn-field resize-none" name="note" rows={2} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
          </label>

          {state === "error" ? (
            <p className="text-[0.98rem] font-medium text-[#A3123C]" role="alert">
              {error}
            </p>
          ) : null}

          <button type="submit" className="nn-btn nn-btn-submit" disabled={state === "sending"}>
            {state === "sending" ? COPY.rsvpSending : COPY.rsvpSend}
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
