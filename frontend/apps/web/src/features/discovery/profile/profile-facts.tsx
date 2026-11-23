import type { SpecialistPublicProfile } from "@workspace/api"
import { useFormatter, useLocale, useTranslations } from "next-intl"

import {
  BLOCK_TONES,
  Display,
  type BlockTone,
} from "@/components/public/blocks"
import { cn } from "@workspace/ui/lib/utils"

type RangeFormat = Intl.NumberFormat & {
  formatRange(start: number, end: number): string
}

/** Wide screens: every fact on one row, however many there are */
const WIDE_COLUMNS: Record<number, string> = {
  1: "lg:grid-cols-1",
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
}
const TONE_ORDER: BlockTone[] = ["card", "highlight", "warm", "soft"]

/** The numbers a patient checks first, as big tiles: experience, ages, price, language */
export function ProfileFacts({
  profile,
}: {
  profile: SpecialistPublicProfile
}) {
  const t = useTranslations("PublicProfile.facts")
  const format = useFormatter()
  const locale = useLocale()

  // "$40–60", written as the language writes ranges and currencies
  const moneyFormat = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: profile.price_currency ?? "USD",
    maximumFractionDigits: 0,
  })
  const numberFormat = new Intl.NumberFormat(locale)
  const range = (
    min: number | null | undefined,
    max: number | null | undefined,
    formatter: Intl.NumberFormat
  ) => {
    const show = (value: number) => formatter.format(value)
    if (min != null && max != null) {
      return min === max
        ? show(min)
        : // In every browser we support; missing from this TypeScript lib
          (formatter as RangeFormat).formatRange(min, max)
    }
    if (min != null) return t("from", { value: show(min) })
    if (max != null) return t("upTo", { value: show(max) })
    return null
  }

  const years = profile.years_of_experience
  const facts = [
    years != null && {
      value: format.number(years),
      label: t("experience", { count: years }),
    },
    {
      value: range(
        profile.min_age_treated,
        profile.max_age_treated,
        numberFormat
      ),
      label: t("ages"),
    },
    {
      value: range(
        profile.session_price_min,
        profile.session_price_max,
        moneyFormat
      ),
      label: t("price"),
    },
    profile.primary_language && {
      value: new Intl.DisplayNames([locale], { type: "language" }).of(
        profile.primary_language
      ),
      label: t("language"),
    },
  ].filter((fact): fact is { value: string; label: string } =>
    Boolean(fact && fact.value)
  )
  if (facts.length === 0) return null

  return (
    <dl
      className={cn(
        // Phones: two a row, a lone last tile spans both
        "grid grid-cols-2 gap-3 sm:gap-4 [&>*:last-child:nth-child(odd)]:col-span-2 lg:[&>*:last-child:nth-child(odd)]:col-span-1",
        WIDE_COLUMNS[facts.length]
      )}
    >
      {facts.map((fact, index) => (
        <div
          key={fact.label}
          className={cn(
            "flex min-h-36 flex-col justify-between gap-4 rounded-[2rem] p-6",
            BLOCK_TONES[TONE_ORDER[index % TONE_ORDER.length]!]
          )}
        >
          <dt className="text-sm font-medium opacity-75">{fact.label}</dt>
          <dd>
            <Display as="p" size="md" dir="auto">
              {fact.value}
            </Display>
          </dd>
        </div>
      ))}
    </dl>
  )
}
