"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import { useRsvp, type RsvpResponse } from "@/components/site/use-rsvp";
import { COPY, EASE_OUT } from "./config";
import { KolamMark } from "./ornaments";

const ORDER: RsvpResponse[] = ["ATTENDING", "MAYBE", "NOT_ATTENDING"];

/**
 * The reply, on the pallu. Each answer is a pulli; choosing one draws its loop
 * around the dot — the only kolam that moves after the opening, and only
 * because the guest asked it to.
 */
export function KolamRsvp({ slug, preview }: { slug: string; preview: boolean }) {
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
        <motion.div key="thanks" {...swap} transition={{ duration: 0.5, ease: EASE_OUT }} className="flex flex-col items-center gap-4 text-center" role="status">
          <KolamMark className="kl-thanks-mark h-24 w-auto" />
          <p className="kl-display text-[2.1rem] font-semibold leading-tight">
            {COPY.rsvpThanks}
            {name.trim() ? `, ${name.trim().split(/\s+/)[0]}` : ""}
          </p>
          <p className="kl-on-korvai-soft max-w-[28ch] text-[1.06rem] leading-relaxed">{COPY.rsvpThanksLine[response]}</p>
          <button type="button" className="kl-btn kl-btn-on-korvai mt-2" onClick={reset}>
            {COPY.rsvpChange}
          </button>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          {...swap}
          transition={{ duration: 0.45, ease: EASE_OUT }}
          className="mx-auto flex w-full max-w-[25rem] flex-col gap-6 text-left"
          onSubmit={(event) => {
            event.preventDefault();
            void submit({ name: name.trim(), phone: phone.trim(), response, guestCount: guests, message: note.trim() });
          }}
        >
          <div className="flex flex-col gap-2">
            <label htmlFor={`${id}-name`} className="kl-label">
              {COPY.rsvpName}
            </label>
            <input id={`${id}-name`} className="kl-field" required maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <div className="flex flex-col gap-2">
            <span id={`${id}-reply`} className="kl-label">
              {COPY.rsvpReply}
            </span>
            <div role="radiogroup" aria-labelledby={`${id}-reply`} className="flex flex-col gap-2">
              {ORDER.map((option) => (
                <button key={option} type="button" role="radio" aria-checked={response === option} className="kl-choice" onClick={() => setResponse(option)}>
                  <svg viewBox="0 0 20 20" className="h-6 w-6 shrink-0" aria-hidden="true">
                    <circle cx="10" cy="10" r="1.9" fill="currentColor" />
                    <path
                      className="kl-choice-loop"
                      pathLength={1}
                      d="M10 2.8 C15 2.8 17.2 6.4 17.2 10 C17.2 13.6 15 17.2 10 17.2 C5 17.2 2.8 13.6 2.8 10 C2.8 6.4 5 2.8 10 2.8 Z"
                    />
                  </svg>
                  <span className="text-[1.05rem]">{COPY.rsvpChoices[option]}</span>
                </button>
              ))}
            </div>
          </div>

          {response === "ATTENDING" ? (
            <div className="flex items-center justify-between gap-4">
              <span className="kl-label" id={`${id}-guests`}>
                {COPY.rsvpGuests}
              </span>
              <div className="flex items-center gap-2" role="group" aria-labelledby={`${id}-guests`}>
                <button
                  type="button"
                  className="kl-btn kl-btn-on-korvai kl-btn-round text-xl"
                  onClick={() => setGuests((g) => Math.max(1, g - 1))}
                  aria-label={COPY.rsvpFewer}
                  disabled={guests <= 1}
                >
                  −
                </button>
                <output className="kl-display w-9 text-center text-[1.8rem] font-semibold" aria-live="polite">
                  {guests}
                </output>
                <button
                  type="button"
                  className="kl-btn kl-btn-on-korvai kl-btn-round text-xl"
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
            <label htmlFor={`${id}-phone`} className="kl-label">
              {COPY.rsvpPhone}
            </label>
            <input id={`${id}-phone`} className="kl-field" type="tel" inputMode="tel" autoComplete="tel" maxLength={32} value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor={`${id}-note`} className="kl-label">
              {COPY.rsvpNote}
            </label>
            <textarea id={`${id}-note`} className="kl-field resize-none" rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
          </div>

          {state === "error" ? (
            <p className="kl-error" role="alert">
              {error}
            </p>
          ) : null}

          <button type="submit" className="kl-btn kl-btn-primary mt-1 w-full text-[1.08rem]" disabled={state === "sending"}>
            {state === "sending" ? COPY.rsvpSending : COPY.rsvpSend}
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
