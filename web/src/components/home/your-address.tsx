"use client";

import { useEffect, useRef, useState } from "react";

/** Real-looking addresses, one per occasion, typed out in turn while the field is idle. */
const EXAMPLES = ["milindshreya", "riya-weds-kabir", "aarav-turns-5", "sharma-griha-pravesh", "nani-at-80"];

const TYPE_MS = 70;
const ERASE_MS = 35;
const HOLD_MS = 1800;

/** Same rules as the backend's normalizeSlug: what people type → a valid subdomain. */
function toSlug(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-/, "")
    .slice(0, 40);
}

/**
 * The homepage's address bar: every invitation lives at its own
 * `<names>.welcomeme.in`. While idle it types out examples; click in and it
 * becomes yours, showing the address as you type.
 */
export function YourAddress({ domain }: { domain: string }) {
  const [typed, setTyped] = useState("");
  const [focused, setFocused] = useState(false);
  const [demo, setDemo] = useState(EXAMPLES[0]);
  const inputRef = useRef<HTMLInputElement>(null);

  const idle = !focused && typed === "";

  useEffect(() => {
    if (!idle) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timer: number;
    let word = 0;
    let shown = EXAMPLES[0].length;
    let erasing = true;

    // Reduced motion: swap whole examples instead of typing them.
    if (reduced) {
      timer = window.setInterval(() => {
        word = (word + 1) % EXAMPLES.length;
        setDemo(EXAMPLES[word]);
      }, HOLD_MS + 1200);
      return () => window.clearInterval(timer);
    }

    const tick = () => {
      const full = EXAMPLES[word];
      if (erasing) {
        shown -= 1;
        if (shown <= 0) {
          erasing = false;
          word = (word + 1) % EXAMPLES.length;
        }
        setDemo(full.slice(0, Math.max(shown, 0)));
        timer = window.setTimeout(tick, shown <= 0 ? 300 : ERASE_MS);
      } else {
        const next = EXAMPLES[word];
        shown += 1;
        setDemo(next.slice(0, shown));
        if (shown >= next.length) {
          erasing = true;
          timer = window.setTimeout(tick, HOLD_MS);
        } else {
          timer = window.setTimeout(tick, TYPE_MS);
        }
      }
    };
    timer = window.setTimeout(tick, HOLD_MS);
    return () => window.clearTimeout(timer);
  }, [idle]);

  const slug = idle ? demo : typed;
  const shownSlug = slug || (focused ? "" : "yournames");

  return (
    <div className="w-full max-w-2xl">
      <label
        className="st-address"
        data-idle={idle || undefined}
        onClick={() => inputRef.current?.focus()}
      >
        <svg className="st-address-lock" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M4.5 7V5a3.5 3.5 0 0 1 7 0v2h.5A1.5 1.5 0 0 1 13.5 8.5v5A1.5 1.5 0 0 1 12 15H4a1.5 1.5 0 0 1-1.5-1.5v-5A1.5 1.5 0 0 1 4 7h.5Zm1.5 0h4V5a2 2 0 1 0-4 0v2Z" />
        </svg>
        <span className="sr-only">Type your names to see your invitation&rsquo;s web address</span>
        <span className="st-address-host">
          <span className="st-address-field">
            <span aria-hidden="true" className="st-address-sizer">
              {shownSlug || " "}
            </span>
            <input
              ref={inputRef}
              value={idle ? demo : typed}
              placeholder={focused ? "yournames" : ""}
              onChange={(e) => setTyped(toSlug(e.target.value))}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              inputMode="url"
              maxLength={60}
            />
            {idle ? <span aria-hidden="true" className="st-address-caret" /> : null}
          </span>
          <span className="st-address-domain">.{domain}</span>
        </span>
      </label>
      <p className="st-mist mt-3 text-[0.95rem]">
        {typed
          ? "That could be your invitation’s address. Make it below and claim it before someone else does."
          : "Your invitation gets its own web address, with your names in it. Tap the bar and type yours."}
      </p>
    </div>
  );
}
