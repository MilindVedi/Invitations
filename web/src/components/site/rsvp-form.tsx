"use client";

import { useState } from "react";
import { useRsvp, type RsvpResponse } from "./use-rsvp";

/** Guest RSVP for the placeholder template. Real templates style their own form on useRsvp. */
export function RsvpForm({ slug }: { slug: string }) {
  const { state, error, submit } = useRsvp(slug);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [response, setResponse] = useState<RsvpResponse>("ATTENDING");
  const [guestCount, setGuestCount] = useState(1);
  const [message, setMessage] = useState("");

  if (state === "done") return <p className="text-center font-medium">Thank you! Your RSVP has been sent.</p>;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void submit({ name, phone, response, guestCount, message });
      }}
      className="mx-auto flex max-w-md flex-col gap-3"
    >
      <input className="field" placeholder="Your name" required value={name} onChange={(e) => setName(e.target.value)} />
      <input className="field" placeholder="Phone (optional)" value={phone} onChange={(e) => setPhone(e.target.value)} />
      <select className="field" value={response} onChange={(e) => setResponse(e.target.value as RsvpResponse)}>
        <option value="ATTENDING">Joyfully attending</option>
        <option value="MAYBE">Maybe</option>
        <option value="NOT_ATTENDING">Regretfully can&apos;t attend</option>
      </select>
      {response !== "NOT_ATTENDING" && (
        <input className="field" type="number" min={1} max={20} value={guestCount} onChange={(e) => setGuestCount(Number(e.target.value))} />
      )}
      <textarea className="field" placeholder="A message for the hosts (optional)" value={message} onChange={(e) => setMessage(e.target.value)} />
      {state === "error" && <p className="text-sm text-red-600">{error}</p>}
      <button className="btn" disabled={state === "sending"}>
        {state === "sending" ? "Sending…" : "Send RSVP"}
      </button>
    </form>
  );
}
