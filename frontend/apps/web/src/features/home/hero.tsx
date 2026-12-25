import { ArrowRightIcon, CircleCheckIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import Image from "next/image"

import { Display, pillButtonClass } from "@/components/public/blocks"
import { HeroCards } from "@/features/home/hero-cards"
import heroPeople from "@/features/home/hero-people.webp"
import heroSky from "@/features/home/hero-sky.jpg"
import { Link } from "@/i18n/navigation"

const POINTS = ["verified", "contact", "free", "languages"] as const

/**
 * The home page's opening: a soft lavender sky (dusk in the dark theme),
 * what Nemouw is and the way to the search, centered, then a specialist
 * with a child rising from the bottom, with what Nemouw does floating
 * around them. It starts at the top of the page, under the site's bar (h-20
 * and its 1px border), which floats over the sky without a background until
 * the page scrolls.
 */
export function Hero() {
  const t = useTranslations("Home.hero")

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate -mt-[calc(5rem+1px)] flex flex-col overflow-hidden [clip-path:ellipse(150%_100%_at_50%_0%)] lg:min-h-svh"
    >
      {/* Stock placeholders until Nemouw has its own: the sky (Pexels
          479333, Pexels License), tinted to the palette, and the people
          (Ahmadreza Rezaie on Unsplash, Unsplash License), cut out and
          faded at the bottom */}
      <Image
        src={heroSky}
        alt=""
        fill
        priority
        placeholder="blur"
        sizes="100vw"
        className="-z-20 object-cover"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-linear-to-b from-white/35 via-transparent to-secondary/50 dark:from-background/90 dark:via-brand/75 dark:to-background/90"
      />

      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center px-4 pt-30 text-center sm:px-6 sm:pt-32 lg:pt-28">
        <Display as="h1" size="xl" id="hero-title" className="max-w-4xl">
          {t("title")}
        </Display>
        <p className="mt-5 max-w-3xl text-lg text-pretty text-foreground/75 sm:text-xl">
          {t("description")}
        </p>
        <Link href="/specialists" className={pillButtonClass("dark", "mt-7")}>
          {t("cta")}
          <ArrowRightIcon className="rtl:rotate-180" aria-hidden />
        </Link>
        <ul className="mt-5 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-medium text-foreground/80 sm:text-base">
          {POINTS.map((point) => (
            <li key={point} className="flex items-center gap-1.5">
              <CircleCheckIcon
                className="size-4 shrink-0 text-primary sm:size-5"
                aria-hidden
              />
              {t(`points.${point}`)}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm text-foreground/70 sm:text-base">
          {t("joinPrompt")}{" "}
          <a
            href="#for-specialists"
            className="font-bold text-foreground underline underline-offset-4"
          >
            {t("joinLink")}
          </a>
        </p>

        {/* The people, at the bottom (mirrored in Arabic, as the cards
            are, so each card stays by the one it is about); the cards float
            in their box. On wide screens they take the height the words
            leave on the first screen (31rem: the bar, the words and the
            gaps; 35.5rem in Arabic, whose title has taller lines). The
            photo is wide, so below that it takes the width instead */}
        <div className="relative mt-auto w-full max-w-2xl pt-8 lg:w-fit lg:max-w-none">
          <Image
            src={heroPeople}
            alt=""
            priority
            sizes="(min-width: 1024px) 54rem, (min-width: 672px) 42rem, 100vw"
            className="h-auto w-full lg:h-[clamp(18rem,calc(100svh-31rem),36rem)] lg:w-auto rtl:-scale-x-100 lg:rtl:h-[clamp(16rem,calc(100svh-35.5rem),36rem)]"
          />
          <HeroCards />
        </div>
      </div>
    </section>
  )
}
