"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useSessionStore } from "@/store/session-store";

const NAV = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/payments", label: "Payments", exact: true },
  { href: "/admin/users", label: "Users", exact: false },
  { href: "/admin/sites", label: "Invitations", exact: true },
  { href: "/admin/legal", label: "Legal", exact: false },
  { href: "/admin/legal/acceptances", label: "Acceptances", exact: true },
  { href: "/admin/pricing", label: "Pricing", exact: true },
  { href: "/test-a-payment", label: "Payment test", exact: true },
];

/**
 * The admin frame and its gate. The gate is only a courtesy — it keeps the
 * screens from showing to people who can't use them; the API refuses every
 * admin call without the ADMIN role regardless.
 */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const { user, ready, restore } = useSessionStore();
  const pathname = usePathname();

  useEffect(() => {
    void restore();
  }, [restore]);

  if (!ready) return <p className="st-mist p-8">Loading…</p>;

  if (!user || !user.roles.includes("ADMIN")) {
    return (
      <main className="mx-auto flex max-w-xl flex-col items-start gap-4 px-4 py-20 sm:px-8">
        <h1 className="st-display text-3xl">Not allowed</h1>
        <p className="st-mist">
          {user ? `${user.email} doesn’t have access to the admin panel.` : "Sign in with an admin account to see this page."}
        </p>
        <Link href={user ? "/dashboard" : "/login"} className="st-btn">
          {user ? "Back to my invitations" : "Sign in"}
        </Link>
      </main>
    );
  }

  // The deepest matching item wins, so /admin/legal/acceptances lights "Acceptances", not "Legal".
  const active = NAV.filter((item) => (item.exact ? pathname === item.href : pathname.startsWith(item.href)))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  return (
    <>
      <header className="border-b border-(--st-line)">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-8">
          <div className="flex items-baseline gap-3">
            <Link href="/" className="st-display text-[1.35rem]">
              WelcomeMe
            </Link>
            <span className="st-mist text-sm font-semibold tracking-wide uppercase">Admin</span>
          </div>
          <Link href="/dashboard" className="st-quiet st-quiet-night text-sm">
            My invitations
          </Link>
        </div>
        <nav aria-label="Admin" className="mx-auto max-w-6xl overflow-x-auto px-4 pb-3 sm:px-8">
          <ul className="flex gap-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active === item.href ? "page" : undefined}
                  className={`st-ghost !min-h-10 !border-transparent text-sm whitespace-nowrap ${active === item.href ? "!bg-(--st-plum-lit) !border-(--st-line)" : "st-mist"}`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">{children}</main>
    </>
  );
}
