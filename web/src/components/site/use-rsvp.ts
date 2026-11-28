"use client";

import { useState } from "react";

export type RsvpResponse = "ATTENDING" | "NOT_ATTENDING" | "MAYBE";

export interface RsvpInput {
  name: string;
  phone?: string;
  response: RsvpResponse;
  guestCount: number;
  message?: string;
}

/**
 * Sending a guest's RSVP — shared by every template's form. The API returns an
 * edit key, kept in this browser, so the same guest can change their answer
 * later (PUT with the key). `preview` (template previews) pretends to succeed.
 */
export function useRsvp(slug: string, { preview = false }: { preview?: boolean } = {}) {
  const storageKey = `welcomeme.rsvp.${slug}`;
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(input: RsvpInput) {
    setState("sending");
    setError("");

    if (preview) {
      await new Promise((resolve) => setTimeout(resolve, 700));
      setState("done");
      return;
    }

    let saved: { id: string; editKey: string } | null = null;
    try {
      saved = JSON.parse(localStorage.getItem(storageKey) ?? "null");
    } catch {
      saved = null;
    }

    const body = {
      name: input.name,
      phone: input.phone || undefined,
      response: input.response,
      guestCount: input.response === "NOT_ATTENDING" ? 1 : input.guestCount,
      message: input.message || undefined,
    };

    let res: Response;
    try {
      res = await fetch(saved ? `/api/public/sites/${slug}/rsvps/${saved.id}` : `/api/public/sites/${slug}/rsvps`, {
        method: saved ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(saved ? { ...body, editKey: saved.editKey } : body),
      });
    } catch {
      setError("Your reply could not be sent. Check your connection and try again.");
      setState("error");
      return;
    }

    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { message?: string | string[] };
      setError(Array.isArray(data.message) ? data.message.join(", ") : (data.message ?? "Your reply could not be sent. Try again."));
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

  return { state, error, submit, reset: () => setState("idle") };
}
