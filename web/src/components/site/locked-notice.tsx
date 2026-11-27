/** What guests see once the free preview has ended without activation. */
export function LockedNotice({ title }: { title: string }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-gray-400">Invitation not yet activated</p>
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="max-w-md text-gray-600">
        This invitation is waiting to be activated by its host. Please check back later or contact the host.
      </p>
    </main>
  );
}
