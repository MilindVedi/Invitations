"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useRsvp, type RsvpResponse } from "@/components/site/use-rsvp";
import { COPY, EASE_OUT } from "./config";
import { SewingButton, StarArt } from "./felt";

const ORDER: RsvpResponse[] = ["ATTENDING", "MAYBE", "NOT_ATTENDING"];

export function LullabyRsvp({ slug, preview }: { slug: string; preview: boolean }) {
  const { state, error, submit, reset } = useRsvp(slug, { preview });
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [response, setResponse] = useState<RsvpResponse>("ATTENDING");
  const [guests, setGuests] = useState(1);
  const [note, setNote] = useState("");

  const swap = {
    initial: { opacity: 0, y: 10, filter: "blur(4px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    exit: { opacity: 0, y: -6, filter: "blur(4px)", transition: { duration: 0.2 } },
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {state === "done" ? (
        <motion.div key="thanks" {...swap} transition={{ duration: 0.5, ease: EASE_OUT }} className="flex flex-col items-center text-center" role="status">
          {/* A star sewn on as thanks — it drops on its thread and swings to rest. */}
          <div className="relative h-28 w-16" aria-hidden="true">
            <motion.div
              className="absolute left-1/2 top-0 flex -translate-x-1/2 flex-col items-center"
              style={{ transformOrigin: "50% 0%" }}
              initial={{ y: -40, rotate: 14 }}
              animate={{ y: 0, rotate: 0 }}
              transition={{ y: { type: "spring", stiffness: 140, damping: 10 }, rotate: { type: "spring", stiffness: 22, damping: 1.4 } }}
            >
              <span className="block h-12 w-px bg-(--lb-cream-soft)" />
              <StarArt alt className="w-14" />
            </motion.div>
          </div>
          <p className="lb-display mt-2 text-[2.1rem] leading-tight text-(--lb-cream)">
            {COPY.rsvpThanks}, {name.trim().split(/\s+/)[0]}
          </p>
          <p className="mt-3 max-w-[28ch] text-[1.125rem] leading-relaxed text-(--lb-cream-soft)">{COPY.rsvpThanksLine[response]}</p>
          <button type="button" className="lb-btn lb-btn-thread mt-7" onClick={reset}>
            {COPY.rsvpChange}
          </button>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          {...swap}
          transition={{ duration: 0.45, ease: EASE_OUT }}
          className="lb-patch mx-auto flex w-full max-w-[26rem] flex-col gap-6 px-6 pb-8 pt-8 text-left sm:px-8"
          onSubmit={(event) => {
            event.preventDefault();
            void submit({ name, phone, response, guestCount: guests, message: note });
          }}
        >
          <label className="flex flex-col gap-2">
            <span className="lb-label">{COPY.rsvpName}</span>
            <input className="lb-field" required maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </label>

          <fieldset className="flex flex-col gap-2">
            <legend className="lb-label mb-2">{COPY.rsvpReply}</legend>
            <div role="radiogroup" aria-label={COPY.rsvpReply} className="flex flex-col gap-2">
              {ORDER.map((option) => (
                <button key={option} type="button" role="radio" aria-checked={response === option} className="lb-choice" onClick={() => setResponse(option)}>
                  <SewingButton />
                  <span>{COPY.rsvpChoices[option]}</span>
                </button>
              ))}
            </div>
          </fieldset>

          {response !== "NOT_ATTENDING" ? (
            <div className="flex items-center justify-between gap-4">
              <span className="lb-label" id="lb-guests-label">
                {COPY.rsvpGuests}
              </span>
              <div className="flex items-center gap-2" role="group" aria-labelledby="lb-guests-label">
                <button type="button" className="lb-btn lb-btn-thread lb-step" onClick={() => setGuests((g) => Math.max(1, g - 1))} aria-label={COPY.rsvpFewer} disabled={guests <= 1}>
                  −
                </button>
                <output className="lb-display w-8 text-center text-[1.9rem] text-(--lb-moon)" aria-live="polite">
                  {guests}
                </output>
                <button type="button" className="lb-btn lb-btn-thread lb-step" onClick={() => setGuests((g) => Math.min(20, g + 1))} aria-label={COPY.rsvpMore} disabled={guests >= 20}>
                  +
                </button>
              </div>
            </div>
          ) : null}

          <label className="flex flex-col gap-2">
            <span className="lb-label">{COPY.rsvpPhone}</span>
            <input className="lb-field" type="tel" inputMode="tel" autoComplete="tel" maxLength={32} value={phone} onChange={(e) => setPhone(e.target.value)} />
          </label>

          <label className="flex flex-col gap-2">
            <span className="lb-label">{COPY.rsvpNote}</span>
            <textarea className="lb-field resize-none" rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
          </label>

          {state === "error" ? (
            <p className="rounded-xl bg-(--lb-blanket)/20 px-4 py-3 text-[1rem] text-(--lb-cream)" role="alert">
              {error}
            </p>
          ) : null}

          <button type="submit" className="lb-btn lb-btn-moon mt-1 w-full" disabled={state === "sending"}>
            {state === "sending" ? COPY.rsvpSending : COPY.rsvpSend}
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
