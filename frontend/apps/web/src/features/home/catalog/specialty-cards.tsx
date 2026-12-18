import type { Locale } from "@workspace/i18n"
import { cn } from "@workspace/ui/lib/utils"
import { ArrowRightIcon } from "lucide-react"
import { getLocale, getTranslations } from "next-intl/server"

import { BLOCK_TONES, type BlockTone } from "@/components/public/blocks"
import { toCatalogLinks } from "@/features/home/catalog/catalog-links"
import { loadCatalog } from "@/features/home/catalog/load-catalog"
import { SectionHeading } from "@/features/home/section-heading"
import { Link } from "@/i18n/navigation"

/** The cards' colors, in turn */
const TONES: readonly BlockTone[] = [
  "brand",
  "highlight",
  "leaf",
  "soft",
  "warm",
]

/**
 * The cards' row: on phones a carousel you swipe two cards at a time (only
 * every other card is a snap point), the next pair peeking in; it runs to
 * the screen's edges, past the page's padding, and leaves room above and
 * below for the hover lift and the focus ring. A grid from tablets up.
 */
const ROW =
  "-mx-4 -my-2 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 py-2 [scrollbar-width:none] sm:mx-0 sm:my-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:py-0 lg:grid-cols-3"

/** One card's place in the row */
const ITEM = "w-[calc(50%-1rem)] shrink-0 odd:snap-start sm:w-auto"

/** A big colored card per specialty, each opening the search for it */
export async function SpecialtyCards() {
  const catalog = await loadCatalog()
  const locale = (await getLocale()) as Locale
  const specialties = toCatalogLinks(
    catalog?.specialties ?? [],
    locale,
    (specialty) => ({ specialty })
  )
  if (specialties.length === 0) return null
  const t = await getTranslations("Home.specialties")

  return (
    <section
      aria-labelledby="specialties-title"
      className="flex flex-col gap-10"
    >
      <SectionHeading
        id="specialties-title"
        eyebrow={t("eyebrow")}
        title={t("title")}
        description={t("description")}
      />
      <ul className={ROW}>
        {specialties.map((specialty, index) => (
          <li key={specialty.id} className={ITEM}>
            <Link
              href={specialty.href}
              className={cn(
                "group flex h-full min-h-44 flex-col justify-between gap-4 rounded-[1.5rem] p-4 transition-transform outline-none hover:-translate-y-1 focus-visible:ring-4 focus-visible:ring-ring/50 motion-reduce:hover:translate-y-0 sm:min-h-48 sm:gap-6 sm:rounded-[2rem] sm:p-8",
                BLOCK_TONES[TONES[index % TONES.length] ?? "brand"]
              )}
            >
              <div className="flex flex-col gap-2">
                <h3 className="text-base font-extrabold tracking-tight text-balance break-words hyphens-auto min-[390px]:text-lg sm:text-3xl">
                  {specialty.label}
                </h3>
                {specialty.description && (
                  <p className="line-clamp-3 text-sm text-pretty opacity-85 sm:text-base">
                    {specialty.description}
                  </p>
                )}
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-bold sm:gap-2 sm:text-base">
                {t("see")}
                <ArrowRightIcon
                  className="size-4 shrink-0 transition-transform group-hover:translate-x-1 sm:size-5 rtl:rotate-180 rtl:group-hover:-translate-x-1"
                  aria-hidden
                />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Holds the cards' place while they load */
export function SpecialtyCardsSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-10">
      <div className="flex max-w-2xl flex-col gap-3">
        <div className="h-4 w-24 rounded bg-muted" />
        <div className="h-10 w-full max-w-md rounded-lg bg-muted" />
      </div>
      <div className={ROW}>
        {[0, 1, 2].map((key) => (
          <div
            key={key}
            className={cn(
              ITEM,
              "h-44 animate-pulse rounded-[1.5rem] bg-muted sm:h-48 sm:rounded-[2rem]"
            )}
          />
        ))}
      </div>
    </div>
  )
}
