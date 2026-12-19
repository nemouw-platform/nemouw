import { ArrowRightIcon, CircleCheckIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import Image from "next/image"

import { Display, pillButtonClass } from "@/components/public/blocks"
import heroPhoto from "@/features/home/hero.jpg"
import { Link } from "@/i18n/navigation"

const POINTS = ["verified", "contact", "free", "languages"] as const

/**
 * The home page's opening: a photo across the whole width, darkened on the
 * text's side, what Nemouw is, and the way to the search. The photo is
 * mirrored in Arabic, so the text never sits on the same people. It starts
 * at the top of the page, under the site's bar (h-20 and its 1px border),
 * which floats over it without a background until the page scrolls: a black
 * shade along its top keeps the bar's light text readable.
 */
export function Hero() {
  const t = useTranslations("Home.hero")

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate -mt-[calc(5rem+1px)] flex min-h-[41rem] items-center overflow-hidden [clip-path:ellipse(150%_100%_at_50%_0%)] lg:min-h-svh"
    >
      {/* A stock placeholder (Pavel Danilyuk, Pexels License) until
          Nemouw has its own */}
      <Image
        src={heroPhoto}
        alt=""
        fill
        priority
        placeholder="blur"
        sizes="100vw"
        className="-z-20 object-cover object-[65%_center] rtl:-scale-x-100"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-linear-to-r from-black/80 via-black/60 to-black/30 lg:via-black/45 lg:to-transparent rtl:bg-linear-to-l"
      />
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 -z-10 h-56 bg-linear-to-b from-black/75 via-black/35 to-transparent"
      />

      <div className="mx-auto w-full max-w-6xl px-4 pt-34 pb-24 text-white sm:px-6 lg:pb-32">
        <div className="flex max-w-2xl flex-col gap-6">
          <Display as="h1" size="xl" id="hero-title">
            {t("title")}
          </Display>
          <p className="max-w-xl text-lg text-pretty text-white/90 sm:text-xl">
            {t("description")}
          </p>
          <Link
            href="/specialists"
            className={pillButtonClass("light", "self-start")}
          >
            {t("cta")}
            <ArrowRightIcon className="rtl:rotate-180" aria-hidden />
          </Link>
          <ul className="grid gap-x-6 gap-y-3 font-medium sm:grid-cols-2">
            {POINTS.map((point) => (
              <li key={point} className="flex items-center gap-2">
                <CircleCheckIcon
                  className="size-5 shrink-0 text-brand-accent"
                  aria-hidden
                />
                {t(`points.${point}`)}
              </li>
            ))}
          </ul>
          <p className="text-white/85">
            {t("joinPrompt")}{" "}
            <a
              href="#for-specialists"
              className="font-bold text-white underline underline-offset-4"
            >
              {t("joinLink")}
            </a>
          </p>
        </div>
      </div>
    </section>
  )
}
