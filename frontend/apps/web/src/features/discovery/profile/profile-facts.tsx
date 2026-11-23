import type { SpecialistPublicProfile } from "@workspace/api"
import { useFormatter, useLocale, useTranslations } from "next-intl"

import { Display, type BlockTone } from "@/components/public/blocks"
import { cn } from "@workspace/ui/lib/utils"

const TILE_TONES: Record<BlockTone, string> = {
  brand: "bg-brand text-brand-foreground",
  accent: "bg-brand-accent text-brand-accent-foreground",
  card: "bg-card text-card-foreground",
  warm: "bg-warm text-foreground",
  soft: "bg-secondary text-foreground",
}
type RangeFormat = Intl.NumberFormat & {
  formatRange(start: number, end: number): string
}

const TONE_ORDER: BlockTone[] = ["card", "accent", "warm", "soft"]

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
    <dl className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {facts.map((fact, index) => (
        <div
          key={fact.label}
          className={cn(
            "flex min-h-36 flex-col justify-between gap-4 rounded-[2rem] p-6",
            TILE_TONES[TONE_ORDER[index % TONE_ORDER.length]!]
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
