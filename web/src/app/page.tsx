import Link from "next/link";
import { YourAddress } from "@/components/home/your-address";
import { SiteFooter } from "@/components/site-footer";
import { trialLength } from "@/lib/business";
import { getActivationPlan } from "@/lib/server/legal";
import { studioFonts } from "@/studio/fonts";
import { OCCASIONS } from "@/studio/occasions";
import "@/studio/studio.css";

/**
 * Per request: the price comes from the API, which the build cannot reach.
 * The fetch itself is cached for a minute.
 */
export const dynamic = "force-dynamic";

/** The domain guests see; locally ROOT_DOMAIN is "localhost", so fall back to the real one. */
const DOMAIN = process.env.ROOT_DOMAIN?.includes(".") ? process.env.ROOT_DOMAIN : "welcomeme.in";

/**
 * The front door: one promise, one button into the studio, the occasions as a
 * way straight in, and the price in plain sight before anyone pays.
 * (The marketing site proper comes with its designs.)
 */
export default async function Home() {
  const plan = await getActivationPlan();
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
          <YourAddress domain={DOMAIN} />
          <Link href="/create" className="st-btn !min-h-14 !px-8 text-lg">
            Create your invitation
          </Link>
          <p className="st-mist text-sm">
            {plan
              ? `Free to make. ${plan.display}, one time, to keep it live — no subscription.`
              : "Free to make and preview. Pay once only when you want it to stay live."}
          </p>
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

        <section aria-labelledby="pricing" className="st-panel mt-16 grid gap-6 px-6 py-8 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-10 sm:px-10">
          <div>
            <h2 id="pricing" className="st-mist text-sm font-semibold tracking-wide uppercase">
              Pricing
            </h2>
            <p className="st-display mt-2 text-[clamp(2.4rem,7vw,3.4rem)] text-(--st-lamp)">{plan ? plan.display : "One price"}</p>
            <p className="st-mist">one time, per invitation</p>
          </div>
          <div className="flex flex-col gap-3">
            <p className="text-lg">
              {plan
                ? `Free to create and preview${plan.trialMinutes ? ` — and once you publish, your link works for ${trialLength(plan.trialMinutes)} so you can share and test it` : ""}. Pay ${plan.display} once and it stays live for good.`
                : "Free to create and preview. Pay once and your invitation stays live for good."}
            </p>
            <p className="st-mist text-sm">
              No subscription and no hidden charges. Paid securely through Razorpay (UPI, cards, net banking). See our{" "}
              <Link href="/refund-policy" className="st-quiet st-quiet-night !min-h-0 !p-0">
                refund policy
              </Link>
              .
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
