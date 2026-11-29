import Link from "next/link";
import { BUSINESS } from "@/lib/business";

const LINKS = [
  { href: "/contact", label: "Contact" },
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/refund-policy", label: "Refund policy" },
  { href: "/delivery-policy", label: "Delivery policy" },
];

/**
 * The platform footer: policies and who runs the site. On every page of the
 * product (home, studio, dashboard, sign-in, legal, admin) — never on a
 * published invitation or a template preview, which belong to the couple and
 * must stay clean. Add it per page; there is no global slot on purpose.
 *
 * `tone="night"` sits on the studio's dark room; `"day"` on the plain white
 * sign-in pages. `clearFab` leaves room on phones for the floating
 * "See it live" button.
 */
export function SiteFooter({ tone = "night", clearFab = false }: { tone?: "night" | "day"; clearFab?: boolean }) {
  const night = tone === "night";
  return (
    <footer
      className={`relative border-t ${night ? "border-[#4d2c55] text-[#cdb9d2]" : "border-gray-200 text-gray-600"} ${clearFab ? "pb-24 lg:pb-0" : ""}`}
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <nav aria-label="Policies and contact">
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`inline-flex min-h-10 items-center rounded-sm underline-offset-[0.25em] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 ${
                    night ? "hover:text-[#faf3e8] focus-visible:outline-[#f6b04b]" : "hover:text-gray-900 focus-visible:outline-[#be185d]"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p>
          © 2026 {BUSINESS.brand} · Operated by {BUSINESS.operator}
        </p>
      </div>
    </footer>
  );
}
