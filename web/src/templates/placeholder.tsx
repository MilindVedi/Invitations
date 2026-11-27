import { RsvpForm } from "@/components/site/rsvp-form";
import type { ViewableSite } from "./registry";

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "full",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});

/**
 * A plain, unstyled rendering of every content section — a stand-in for the
 * real template designs, and a reference for what data each design receives.
 * Sections are shown only if the template supports them and the owner has not
 * hidden them (`site.sections` already accounts for both).
 */
export function PlaceholderTemplate({ site }: { site: ViewableSite }) {
  const { content, media } = site;
  const show = (section: string) => site.sections.includes(section);
  const img = (id?: string | null) => (id ? media[id] : undefined);

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-12 px-6 py-12 text-center">
      {show("hero") && (
        <section className="flex flex-col items-center gap-3">
          {img(content.hero.coverMediaId) && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img(content.hero.coverMediaId)} alt="" className="max-h-96 w-full rounded-lg object-cover" />
          )}
          <h1 className="text-4xl font-bold">{content.hero.title}</h1>
          {content.hero.subtitle && <p className="text-lg text-gray-600">{content.hero.subtitle}</p>}
        </section>
      )}

      {show("hosts") && content.hosts.length > 0 && (
        <section className="flex justify-center gap-8">
          {content.hosts.map((host) => (
            <div key={host.name}>
              <p className="font-semibold">{host.name}</p>
              {host.role && <p className="text-sm text-gray-500">{host.role}</p>}
            </div>
          ))}
        </section>
      )}

      {show("message") && content.message && <p className="whitespace-pre-line text-gray-700">{content.message}</p>}

      {show("events") && content.events.length > 0 && (
        <section className="flex flex-col gap-4">
          {content.events.map((event) => (
            <div key={event.id} className="card">
              <p className="font-semibold">{event.name}</p>
              <p className="text-sm text-gray-600">{dateFormat.format(new Date(event.startsAt))}</p>
              {event.venueName && <p className="text-sm">{event.venueName}</p>}
              {event.address && <p className="text-sm text-gray-500">{event.address}</p>}
              {event.mapUrl && (
                <a className="text-sm text-brand" href={event.mapUrl} target="_blank" rel="noreferrer noopener">
                  Open map
                </a>
              )}
            </div>
          ))}
        </section>
      )}

      {show("gallery") && content.gallery.some((id) => media[id]) && (
        <section className="grid grid-cols-2 gap-2">
          {content.gallery
            .filter((id) => media[id])
            .map((id) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={id} src={media[id]} alt="" className="aspect-square w-full rounded object-cover" />
            ))}
        </section>
      )}

      {show("rsvp") && site.rsvpOpen && (
        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold">RSVP</h2>
          {content.rsvp.note && <p className="text-sm text-gray-600">{content.rsvp.note}</p>}
          <RsvpForm slug={site.slug} />
        </section>
      )}

      {show("contacts") && content.contacts.length > 0 && (
        <section className="text-sm">
          {content.contacts.map((contact) => (
            <p key={contact.phone}>
              {contact.label ? `${contact.label}: ` : ""}
              {contact.name} — <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`}>{contact.phone}</a>
            </p>
          ))}
        </section>
      )}
    </main>
  );
}
