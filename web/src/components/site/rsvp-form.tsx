"use client";

import { useState } from "react";

type Response = "ATTENDING" | "NOT_ATTENDING" | "MAYBE";

/**
 * Guest RSVP. The API returns an edit key, kept in this browser, so the same
 * guest can change their answer later (PUT with the key). Placeholder UI.
 */
export function RsvpForm({ slug }: { slug: string }) {
  const storageKey = `welcomeme.rsvp.${slug}`;
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [response, setResponse] = useState<Response>("ATTENDING");
  const [guestCount, setGuestCount] = useState(1);
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setState("sending");
    let saved: { id: string; editKey: string } | null = null;
    try {
      saved = JSON.parse(localStorage.getItem(storageKey) ?? "null");
    } catch {
      saved = null;
    }

    const body = { name, phone: phone || undefined, response, guestCount, message: message || undefined };
    const res = await fetch(
      saved ? `/api/public/sites/${slug}/rsvps/${saved.id}` : `/api/public/sites/${slug}/rsvps`,
      {
        method: saved ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(saved ? { ...body, editKey: saved.editKey } : body),
      },
    );

    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { message?: string | string[] };
      setError(Array.isArray(data.message) ? data.message.join(", ") : (data.message ?? "Could not send your RSVP."));
      setState("error");
      return;
    }
    if (!saved) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(await res.json()));
      } catch {
        // Fine — they just cannot edit it later from this browser.
      }
    }
    setState("done");
  }

  if (state === "done") return <p className="text-center font-medium">Thank you! Your RSVP has been sent.</p>;

  return (
    <form onSubmit={submit} className="mx-auto flex max-w-md flex-col gap-3">
      <input className="field" placeholder="Your name" required value={name} onChange={(e) => setName(e.target.value)} />
      <input className="field" placeholder="Phone (optional)" value={phone} onChange={(e) => setPhone(e.target.value)} />
      <select className="field" value={response} onChange={(e) => setResponse(e.target.value as Response)}>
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
