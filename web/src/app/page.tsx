import Link from "next/link";

/** Placeholder landing page — replaced when the designs arrive. */
export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col items-center justify-center gap-6 px-6 text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-brand">WelcomeMe</p>
      <h1 className="text-4xl font-bold">Create your invitation. Share your happiness.</h1>
      <p className="text-gray-600">
        Engagements, weddings and birthdays — pick a template, add your details and photos, publish, and share on
        WhatsApp.
      </p>
      <div className="flex gap-3">
        <Link href="/signup" className="btn">
          Get started
        </Link>
        <Link href="/login" className="btn-outline">
          Sign in
        </Link>
      </div>
    </main>
  );
}
