import type { SpecialistSearchResult } from "@workspace/api"
import {
  BadgeCheckIcon,
  ChevronRightIcon,
  MapPinIcon,
  UserRoundIcon,
} from "lucide-react"
import { useLocale, useTranslations } from "next-intl"

import { Pill } from "@/components/public/blocks"
import {
  formatRange,
  fullName,
  priceFormat,
} from "@/features/discovery/profile/profile"
import { Link } from "@/i18n/navigation"

/** Conditions shown on a card; the rest are counted ("+3") */
const SHOWN_CONDITIONS = 3

/**
 * One specialist in the results: who they are, where, what they treat, and
 * their price. The whole card links to their profile.
 */
export function ResultCard({
  result,
  specialty,
  conditions,
}: {
  result: SpecialistSearchResult
  specialty: string | undefined
  /** Their conditions' names, in the page's language */
  conditions: string[]
}) {
  const t = useTranslations("Search.result")
  const tFacts = useTranslations("PublicProfile.facts")
  const locale = useLocale()
  const name = fullName(result)
  const words = {
    from: (value: string) => tFacts("from", { value }),
    upTo: (value: string) => tFacts("upTo", { value }),
  }
  const price = formatRange(
    result.session_price_min,
    result.session_price_max,
    priceFormat(locale, result.price_currency),
    words
  )
  const ages = formatRange(
    result.min_age_treated,
    result.max_age_treated,
    new Intl.NumberFormat(locale),
    words
  )
  const place = [
    result.city,
    result.distance_km != null &&
      t("distance", {
        km: new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(
          result.distance_km
        ),
      }),
  ]
    .filter(Boolean)
    .join(" · ")
  const facts = [
    result.years_of_experience != null &&
      t("years", { count: result.years_of_experience }),
    ages && t("ages", { ages }),
  ].filter(Boolean)

  return (
    <article className="group relative flex flex-col gap-5 rounded-[2rem] bg-card p-5 text-card-foreground ring-1 ring-foreground/5 transition-shadow hover:shadow-lg sm:flex-row sm:items-center sm:gap-6 sm:p-6">
      <span className="relative size-20 shrink-0 overflow-hidden rounded-full bg-secondary sm:size-24">
        {result.profile_picture_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={result.profile_picture_url}
            alt=""
            loading="lazy"
            className="size-full object-cover"
          />
        ) : (
          <UserRoundIcon
            aria-hidden
            className="absolute inset-0 m-auto size-1/2 text-brand/60"
          />
        )}
      </span>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h2 className="flex items-center gap-1.5 text-xl font-extrabold tracking-tight">
            <Link
              href={`/specialists/${result.username}`}
              // The whole card is the link's target area
              className="outline-none after:absolute after:inset-0 after:rounded-[2rem] focus-visible:after:ring-4 focus-visible:after:ring-ring/50"
            >
              {name}
            </Link>
            <BadgeCheckIcon
              role="img"
              aria-label={t("verified")}
              className="size-5 shrink-0 text-primary dark:text-brand-accent"
            />
          </h2>
          {specialty && (
            <Pill className="bg-secondary px-3 py-1 text-xs text-secondary-foreground">
              {specialty}
            </Pill>
          )}
        </div>
        {(result.title || result.headline) && (
          <p className="line-clamp-2 text-pretty text-muted-foreground">
            {[result.title, result.headline].filter(Boolean).join(" · ")}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          {place && (
            <span className="flex items-center gap-1">
              <MapPinIcon aria-hidden className="size-4" />
              {place}
            </span>
          )}
          {facts.map((fact) => (
            <span key={String(fact)}>{fact}</span>
          ))}
        </div>
        {conditions.length > 0 && (
          <ul className="mt-1 flex flex-wrap gap-1.5">
            {conditions.slice(0, SHOWN_CONDITIONS).map((condition) => (
              <li key={condition}>
                <Pill className="bg-warm px-2.5 py-1 text-xs">{condition}</Pill>
              </li>
            ))}
            {conditions.length > SHOWN_CONDITIONS && (
              <li>
                <Pill className="px-2 py-1 text-xs text-muted-foreground">
                  {t("moreConditions", {
                    count: conditions.length - SHOWN_CONDITIONS,
                  })}
                </Pill>
              </li>
            )}
          </ul>
        )}
      </div>

      <div className="flex items-center justify-between gap-4 border-t pt-4 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
        {price ? (
          <p className="flex flex-col sm:items-end">
            <span className="text-xl font-extrabold tracking-tight">
              {price}
            </span>
            <span className="text-xs text-muted-foreground">
              {t("perSession")}
            </span>
          </p>
        ) : (
          <span />
        )}
        <span
          aria-hidden
          className="inline-flex h-10 items-center gap-1 rounded-full bg-primary px-4 text-sm font-bold text-primary-foreground transition-colors group-hover:bg-primary/90"
        >
          {t("viewProfile")}
          <ChevronRightIcon className="size-4 rtl:-scale-x-100" />
        </span>
      </div>
    </article>
  )
}
