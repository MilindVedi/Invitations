import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Renders a legal section body (ported from JSMF main-web). The body is plain
 * text written in the admin panel — never HTML — and it is rendered as React
 * text only, so nothing typed there can inject markup into the page:
 *
 * - a blank line separates blocks;
 * - a block whose every line starts with "- " is a bulleted list, anything
 *   else a paragraph (single newlines inside it are kept as line breaks, so an
 *   address can be written one line per line);
 * - `[text](url)` is a link when the url is internal ("/…"), https, mailto or
 *   tel, and plain text otherwise.
 *
 * Works on the server (policy pages) and the client (the admin preview).
 */
export function LegalText({ body }: { body: string }) {
  const blocks = body
    .replace(/\r\n?/g, "\n")
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <>
      {blocks.map((block, index) => {
        const lines = block.split("\n").map((line) => line.trim());
        if (lines.every((line) => line.startsWith("- "))) {
          return (
            <ul key={index} className="list-disc space-y-1.5 pl-5 marker:text-(--st-marigold-ink)">
              {lines.map((line, i) => (
                <li key={i}>{inline(line.slice(2).trim())}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={index}>
            {lines.map((line, i) => (
              <span key={i}>
                {i > 0 ? <br /> : null}
                {inline(line)}
              </span>
            ))}
          </p>
        );
      })}
    </>
  );
}

const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;
const LINK_CLASS = "font-semibold text-(--st-marigold-ink) underline decoration-1 underline-offset-[0.2em] hover:decoration-2";

function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(LINK)) {
    const start = match.index;
    if (start > last) out.push(text.slice(last, start));
    const [whole, label, url] = match;
    out.push(link(label, url, start) ?? label);
    last = start + whole.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function link(label: string, url: string, key: number): ReactNode | null {
  // "//host" is protocol-relative — an external link dressed as an internal
  // one — and browsers read "/\host" the same way.
  if (url.startsWith("/") && !url.startsWith("//") && !url.startsWith("/\\")) {
    return (
      <Link key={key} href={url} className={LINK_CLASS}>
        {label}
      </Link>
    );
  }
  if (url.startsWith("https://")) {
    return (
      <a key={key} href={url} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
        {label}
      </a>
    );
  }
  if (url.startsWith("mailto:") || url.startsWith("tel:")) {
    return (
      <a key={key} href={url} className={LINK_CLASS}>
        {label}
      </a>
    );
  }
  return null;
}

/** The sections of a document, numbered — shared by the policy pages and the admin preview. */
export function LegalSections({ sections }: { sections: { id: string; heading: string; body: string }[] }) {
  let number = 0;
  return (
    <div className="flex flex-col gap-8">
      {sections.map((section, index) => {
        const heading = section.heading.trim();
        return (
          <section key={section.id || index} id={section.id || undefined} className="scroll-mt-24">
            {heading ? (
              <h2 className="st-display mb-3 text-[1.35rem] text-(--st-ink)">
                <span className="text-(--st-marigold-ink)">{++number}.</span> {heading}
              </h2>
            ) : null}
            <div className="flex flex-col gap-3 text-[1rem] leading-relaxed text-(--st-ink)">
              <LegalText body={section.body} />
            </div>
          </section>
        );
      })}
    </div>
  );
}
