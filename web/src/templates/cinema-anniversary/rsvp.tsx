"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useRsvp, type RsvpResponse } from "@/components/site/use-rsvp";
import { COPY, EASE_OUT } from "./config";

const ORDER: RsvpResponse[] = ["ATTENDING", "MAYBE", "NOT_ATTENDING"];

/**
 * The reply is a paper cinema ticket: the form on the body, "Admit 2" on the
 * stub (it follows the guest count as you change it). When the reply is sent,
 * the stub tears off along the perforation and stays with the guest.
 */
export function TicketRsvp({
  slug,
  preview,
  ticketNumber,
  showDate,
  showTime,
}: {
  slug: string;
  preview: boolean;
  ticketNumber: string;
  showDate?: string;
  showTime?: string;
}) {
  const { state, error, submit, reset } = useRsvp(slug, { preview });
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [response, setResponse] = useState<RsvpResponse>("ATTENDING");
  const [guests, setGuests] = useState(2);
  const [note, setNote] = useState("");
  const done = state === "done";

  const swap = {
    initial: { opacity: 0, filter: "blur(4px)" },
    animate: { opacity: 1, filter: "blur(0px)" },
    exit: { opacity: 0, filter: "blur(4px)", transition: { duration: 0.2 } },
    transition: { duration: 0.45, ease: EASE_OUT },
  };

  return (
    <div className={`ss-ticket ${done ? "is-torn" : ""}`}>
      <div className="ss-ticket-body">
        <AnimatePresence mode="wait" initial={false}>
          {done ? (
            <motion.div key="thanks" {...swap} className="flex min-h-[16rem] flex-col items-center justify-center gap-3 px-2 py-6 text-center" role="status">
              <p className="ss-display text-[2rem] leading-tight text-(--ss-ticket-ink)">
                {COPY.rsvpThanks}, {name.trim().split(/\s+/)[0]}
              </p>
              <p className="max-w-[26ch] text-[1.06rem] leading-relaxed text-(--ss-ticket-ink-soft)">{COPY.rsvpThanksLine[response]}</p>
              <button type="button" className="ss-btn ss-btn-ink mt-3" onClick={reset}>
                {COPY.rsvpChange}
              </button>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              {...swap}
              className="flex flex-col gap-6 text-left"
              onSubmit={(event) => {
                event.preventDefault();
                void submit({ name, phone, response, guestCount: guests, message: note });
              }}
            >
              <label className="flex flex-col gap-1">
                <span className="ss-label">{COPY.rsvpName}</span>
                <input className="ss-field" required maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
              </label>

              <fieldset className="flex flex-col gap-2">
                <legend className="ss-label mb-2">{COPY.rsvpReply}</legend>
                {ORDER.map((option) => (
                  <label key={option} className="ss-choice">
                    <input type="radio" name="ss-reply" value={option} checked={response === option} onChange={() => setResponse(option)} className="ss-choice-input" />
                    <span className="ss-choice-mark" aria-hidden="true" />
                    <span className="text-[1.06rem]">{COPY.rsvpChoices[option]}</span>
                  </label>
                ))}
              </fieldset>

              {response !== "NOT_ATTENDING" ? (
                <div className="flex items-center justify-between gap-4">
                  <span className="ss-label" id="ss-seats-label">
                    {COPY.rsvpGuests}
                  </span>
                  <div className="flex items-center gap-2" role="group" aria-labelledby="ss-seats-label">
                    <button type="button" className="ss-step" onClick={() => setGuests((g) => Math.max(1, g - 1))} aria-label={COPY.rsvpFewer} disabled={guests <= 1}>
                      −
                    </button>
                    <output className="ss-display w-10 text-center text-[1.8rem] text-(--ss-ticket-ink)" aria-live="polite">
                      {guests}
                    </output>
                    <button type="button" className="ss-step" onClick={() => setGuests((g) => Math.min(20, g + 1))} aria-label={COPY.rsvpMore} disabled={guests >= 20}>
                      +
                    </button>
                  </div>
                </div>
              ) : null}

              <label className="flex flex-col gap-1">
                <span className="ss-label">{COPY.rsvpPhone}</span>
                <input className="ss-field" type="tel" inputMode="tel" autoComplete="tel" maxLength={32} value={phone} onChange={(e) => setPhone(e.target.value)} />
              </label>

              <label className="flex flex-col gap-1">
                <span className="ss-label">{COPY.rsvpNote}</span>
                <textarea className="ss-field resize-none" rows={2} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
              </label>

              {state === "error" ? (
                <p className="text-[0.98rem] font-bold text-(--ss-ticket-ink)" role="alert">
                  {error}
                </p>
              ) : null}

              <button type="submit" className="ss-btn ss-btn-solid w-full" disabled={state === "sending"}>
                {state === "sending" ? COPY.rsvpSending : COPY.rsvpSend[response]}
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>

      <motion.div
        className="ss-stub"
        animate={done ? { y: 26, rotate: -2.5 } : { y: 0, rotate: 0 }}
        transition={{ type: "spring", duration: 0.7, bounce: 0.25 }}
        aria-label={done ? COPY.stubTorn : undefined}
      >
        <span className="ss-stub-perf" aria-hidden="true" />
        <div className="flex items-end justify-between gap-4">
          <div>
            {response === "NOT_ATTENDING" ? (
              <p className="ss-display text-[1.7rem] leading-none text-(--ss-ticket-ink)">{COPY.stubRegrets}</p>
            ) : (
              <p className="flex items-baseline gap-2 text-(--ss-ticket-ink)">
                <span className="text-[1rem] italic">{COPY.stubAdmit}</span>
                <span className="ss-display text-[2.6rem] leading-none tabular-nums">{guests}</span>
              </p>
            )}
            {response === "MAYBE" ? <p className="mt-1 text-[0.92rem] italic text-(--ss-ticket-ink-soft)">{COPY.stubMaybe}</p> : null}
          </div>
          <div className="text-right text-[0.9rem] leading-snug text-(--ss-ticket-ink-soft)">
            <p className="ss-display text-[1.05rem] text-(--ss-ticket-ink)">{COPY.stubClass}</p>
            {showDate ? <p>{showDate}</p> : null}
            {showTime ? <p>{showTime}</p> : null}
            <p className="tabular-nums">
              {COPY.stubNumber} {ticketNumber}
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
