/**
 * The one HTML shell every WelcomeMe email uses. Deliberately plain: inline
 * styles only (most mail clients strip <style>), one column, one button.
 *
 * Every value interpolated into HTML goes through `escapeHtml` — names and
 * titles come from users, and an email is HTML rendered in someone's inbox.
 */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface EmailContent {
  subject: string;
  text: string;
  html: string;
}

export function renderEmail(input: {
  subject: string;
  /** Plain paragraphs, already escaped where they contain user text. */
  paragraphsHtml: string[];
  /** The same message as plain text — always sent alongside the HTML. */
  text: string;
  button?: { label: string; url: string };
  /** A large monospace code block (verification codes). */
  code?: string;
  /** Small print under the button/code. Plain text; escaped here. */
  footnote?: string;
}): EmailContent {
  const button = input.button
    ? `<p style="margin:28px 0"><a href="${escapeHtml(input.button.url)}" style="background:#be185d;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:8px;font-weight:600;display:inline-block">${escapeHtml(input.button.label)}</a></p>`
    : '';
  const code = input.code
    ? `<p style="margin:24px 0;font-size:32px;letter-spacing:8px;font-weight:700;font-family:Menlo,Consolas,monospace;color:#111827">${escapeHtml(input.code)}</p>`
    : '';

  const html = `<!doctype html>
<html><body style="margin:0;padding:0;background:#f9fafb">
<div style="max-width:560px;margin:0 auto;padding:32px 24px;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#374151;font-size:15px;line-height:1.6">
<p style="font-size:20px;font-weight:700;color:#be185d;margin:0 0 24px">WelcomeMe</p>
${input.paragraphsHtml.map((p) => `<p style="margin:0 0 14px">${p}</p>`).join('\n')}
${code}
${button}
${input.footnote ? `<p style="margin:0 0 14px;font-size:13px;color:#6b7280">${escapeHtml(input.footnote)}</p>` : ''}
<p style="margin:32px 0 0;font-size:12px;color:#9ca3af">WelcomeMe — Create your invitation. Share your happiness.</p>
</div></body></html>`;

  return { subject: input.subject, text: input.text, html };
}
