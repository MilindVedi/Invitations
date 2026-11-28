"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useRsvp, type RsvpResponse } from "@/components/site/use-rsvp";
import { COPY, EASE_OUT } from "./config";
import { Rosette } from "./ornaments";

const ORDER: RsvpResponse[] = ["ATTENDING", "MAYBE", "NOT_ATTENDING"];

export function RoyalRsvp({ slug, preview }: { slug: string; preview: boolean }) {
  const { state, error, submit, reset } = useRsvp(slug, { preview });
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [response, setResponse] = useState<RsvpResponse>("ATTENDING");
  const [guests, setGuests] = useState(1);
  const [note, setNote] = useState("");

  const swap = {
    initial: { opacity: 0, y: 10, filter: "blur(4px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    exit: { opacity: 0, y: -6, filter: "blur(4px)", transition: { duration: 0.25 } },
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {state === "done" ? (
        <motion.div key="thanks" {...swap} transition={{ duration: 0.6, ease: EASE_OUT }} className="flex flex-col items-center gap-4 text-center" role="status">
          <Rosette size={34} />
          <p className="rv-display text-[2rem] text-rv-ink">
            {COPY.rsvpThanks}, {name.trim().split(/\s+/)[0]}
          </p>
          <p className="max-w-[26ch] text-[1.08rem] leading-relaxed text-rv-ink-soft">{COPY.rsvpThanksLine[response]}</p>
          <button type="button" className="rv-btn mt-2" onClick={reset}>
            {COPY.rsvpChange}
          </button>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          {...swap}
          transition={{ duration: 0.5, ease: EASE_OUT }}
          className="mx-auto flex w-full max-w-[24rem] flex-col gap-6 text-left"
          onSubmit={(event) => {
            event.preventDefault();
            void submit({ name, phone, response, guestCount: guests, message: note });
          }}
        >
          <label className="flex flex-col gap-1">
            <span className="text-[0.92rem] italic text-rv-ink-soft">{COPY.rsvpName}</span>
            <input className="rv-field" required maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </label>

          <div role="radiogroup" aria-label="Your reply" className="flex flex-col gap-2.5">
            {ORDER.map((option) => (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={response === option}
                className="rv-choice"
                onClick={() => setResponse(option)}
              >
                <span className="rv-choice-bead" />
                <span className="text-[1.04rem]">{COPY.rsvpChoices[option]}</span>
              </button>
            ))}
          </div>

          {response !== "NOT_ATTENDING" ? (
            <div className="flex items-center justify-between gap-4">
              <span className="text-[0.98rem] italic text-rv-ink-soft">{COPY.rsvpGuests}</span>
              <div className="flex items-center gap-3">
                <button type="button" className="rv-btn h-10 w-10 !p-0 text-lg" onClick={() => setGuests((g) => Math.max(1, g - 1))} aria-label={COPY.rsvpFewer} disabled={guests <= 1}>
                  −
                </button>
                <output className="rv-display w-8 text-center text-[1.7rem] text-rv-ink" aria-live="polite">
                  {guests}
                </output>
                <button type="button" className="rv-btn h-10 w-10 !p-0 text-lg" onClick={() => setGuests((g) => Math.min(20, g + 1))} aria-label={COPY.rsvpMore} disabled={guests >= 20}>
                  +
                </button>
              </div>
            </div>
          ) : null}

          <label className="flex flex-col gap-1">
            <span className="text-[0.92rem] italic text-rv-ink-soft">{COPY.rsvpPhone}</span>
            <input className="rv-field" type="tel" inputMode="tel" autoComplete="tel" maxLength={32} value={phone} onChange={(e) => setPhone(e.target.value)} />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[0.92rem] italic text-rv-ink-soft">{COPY.rsvpNote}</span>
            <textarea className="rv-field resize-none" rows={2} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
          </label>

          {state === "error" ? (
            <p className="text-[0.95rem] text-rv-garnet" role="alert">
              {error}
            </p>
          ) : null}

          <button type="submit" className="rv-btn rv-btn-primary mt-1 w-full text-[1.05rem]" disabled={state === "sending"}>
            {state === "sending" ? COPY.rsvpSending : COPY.rsvpSend}
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
