"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useState } from "react";
import { useRsvp, type RsvpResponse } from "@/components/site/use-rsvp";
import { COPY, EASE_OUT } from "./config";
import { Burst } from "./confetti";
import { Icon } from "./paper";

const ORDER: RsvpResponse[] = ["ATTENDING", "MAYBE", "NOT_ATTENDING"];

export function BalloonRsvp({ slug, preview, seed }: { slug: string; preview: boolean; seed: number }) {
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
  const firstName = name.trim().split(/\s+/)[0];
  // The thank-you is much shorter than the form: bring it into view so the guest sees it.
  const showThanks = useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
  }, []);

  return (
    <AnimatePresence mode="wait" initial={false}>
      {state === "done" ? (
        <motion.div key="thanks" ref={showThanks} {...swap} transition={{ duration: 0.5, ease: EASE_OUT }} className="relative flex flex-col items-center gap-3 py-4 text-center" role="status">
          {response === "ATTENDING" ? <Burst seed={seed + 7} count={26} reach={150} unit="px" fall="120px" className="bp-thanks-burst" /> : null}
          <p className="bp-display bp-letters text-[clamp(2rem,9vw,2.6rem)] leading-none">
            {COPY.rsvpThanks}
            {firstName ? `, ${firstName}` : ""}!
          </p>
          <p className="max-w-[26ch] text-[1.1rem] leading-relaxed text-(--bp-ink-soft)">{COPY.rsvpThanksLine[response]}</p>
          <button type="button" className="bp-btn mt-3" onClick={reset}>
            {COPY.rsvpChange}
          </button>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          {...swap}
          transition={{ duration: 0.4, ease: EASE_OUT }}
          className="mx-auto flex w-full max-w-[24rem] flex-col gap-5 text-left"
          onSubmit={(event) => {
            event.preventDefault();
            void submit({ name, phone, response, guestCount: guests, message: note });
          }}
        >
          <label className="flex flex-col gap-1.5">
            <span className="bp-label">{COPY.rsvpName}</span>
            <input className="bp-field" required maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </label>

          <div role="radiogroup" aria-label={COPY.rsvpChoiceGroup} className="flex flex-col gap-2.5">
            {ORDER.map((option) => (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={response === option}
                className="bp-choice"
                onClick={() => setResponse(option)}
              >
                <span className="bp-choice-dot">{response === option ? <Icon name="check" /> : null}</span>
                <span>{COPY.rsvpChoices[option]}</span>
              </button>
            ))}
          </div>

          {response !== "NOT_ATTENDING" ? (
            <div className="flex items-center justify-between gap-4">
              <span className="bp-label">{COPY.rsvpGuests}</span>
              <div className="flex shrink-0 items-center gap-2">
                <button type="button" className="bp-btn bp-btn-round" onClick={() => setGuests((g) => Math.max(1, g - 1))} aria-label={COPY.rsvpFewer} disabled={guests <= 1}>
                  −
                </button>
                <output className="bp-display w-9 text-center text-[1.8rem] leading-none" aria-live="polite">
                  {guests}
                </output>
                <button type="button" className="bp-btn bp-btn-round" onClick={() => setGuests((g) => Math.min(20, g + 1))} aria-label={COPY.rsvpMore} disabled={guests >= 20}>
                  +
                </button>
              </div>
            </div>
          ) : null}

          <label className="flex flex-col gap-1.5">
            <span className="bp-label">{COPY.rsvpPhone}</span>
            <input className="bp-field" type="tel" inputMode="tel" autoComplete="tel" maxLength={32} value={phone} onChange={(e) => setPhone(e.target.value)} />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="bp-label">{COPY.rsvpNote}</span>
            <textarea className="bp-field resize-none" rows={2} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
          </label>

          {state === "error" ? (
            <p className="bp-error" role="alert">
              {error}
            </p>
          ) : null}

          <button type="submit" className="bp-btn bp-btn-primary mt-1 w-full" disabled={state === "sending"}>
            {state === "sending" ? COPY.rsvpSending : COPY.rsvpSend}
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
