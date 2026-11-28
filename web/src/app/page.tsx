import Link from "next/link";
import { studioFonts } from "@/studio/fonts";
import { OCCASIONS } from "@/studio/occasions";
import "@/studio/studio.css";

/**
 * The front door: one promise, one button into the studio, and the occasions
 * as a way straight in. (The marketing site proper comes with its designs.)
 */
export default function Home() {
  return (
    <div className={`st-root ${studioFonts} relative overflow-hidden`}>
      <div className="st-lamp -top-[30rem] left-1/2 -translate-x-1/2" />
      <header className="relative mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-8">
        <span className="st-display text-[1.35rem]">WelcomeMe</span>
        <Link href="/login" className="st-ghost">
          Sign in
        </Link>
      </header>

      <main className="relative mx-auto max-w-6xl px-4 pb-20 sm:px-8">
        <section className="flex flex-col items-start gap-6 pt-14 pb-12 sm:pt-24">
          <h1 className="st-display max-w-3xl text-balance text-[clamp(2.6rem,8vw,4.8rem)]">Create your invitation. Share your happiness.</h1>
          <p className="st-mist max-w-xl text-lg">
            Pick your occasion and a design, type your names and dates, and watch your invitation come to life — then share it on WhatsApp.
          </p>
          <Link href="/create" className="st-btn !min-h-14 !px-8 text-lg">
            Create your invitation
          </Link>
          <p className="st-mist text-sm">Free to make and preview. Pay once only when you want it to stay live.</p>
        </section>

        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {OCCASIONS.map((occasion) => (
            <li key={occasion.key}>
              <Link href={`/create?step=template&occasion=${occasion.key}`} className="st-tile flex aspect-[3/4] flex-col justify-end p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={occasion.photo} alt="" loading="lazy" decoding="async" />
                <span className="st-display text-lg text-(--st-ivory)">{occasion.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
