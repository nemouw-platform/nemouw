import type { Locale } from "@workspace/i18n"
import { cn } from "@workspace/ui/lib/utils"
import { ArrowRightIcon } from "lucide-react"
import { getLocale, getTranslations } from "next-intl/server"

import { Block, pillButtonClass } from "@/components/public/blocks"
import { toCatalogLinks } from "@/features/home/catalog/catalog-links"
import { loadCatalog } from "@/features/home/catalog/load-catalog"
import { SectionHeading } from "@/features/home/section-heading"
import { Link } from "@/i18n/navigation"

/** The chips' colors, in turn */
const CHIP_TONES = [
  "bg-card text-card-foreground",
  "bg-brand-accent text-brand-accent-foreground",
  "bg-highlight text-highlight-foreground",
  "bg-warm text-foreground",
] as const

/** Every condition as a chip, each opening the search for it */
export async function ConditionChips() {
  const catalog = await loadCatalog()
  const locale = (await getLocale()) as Locale
  const conditions = toCatalogLinks(
    catalog?.conditions ?? [],
    locale,
    (condition) => ({ conditions: [condition] })
  )
  if (conditions.length === 0) return null
  const t = await getTranslations("Home.conditions")

  return (
    <Block
      tone="soft"
      aria-labelledby="conditions-title"
      className="grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-center"
    >
      <div className="flex flex-col gap-6">
        <SectionHeading
          id="conditions-title"
          eyebrow={t("eyebrow")}
          title={t("title")}
          description={t("description")}
        />
        <Link
          href="/specialists"
          className={pillButtonClass("dark", "self-start")}
        >
          {t("all")}
          <ArrowRightIcon className="rtl:rotate-180" aria-hidden />
        </Link>
      </div>
      <ul className="flex flex-wrap gap-2.5">
        {conditions.map((condition, index) => (
          <li key={condition.id}>
            <Link
              href={condition.href}
              className={cn(
                "inline-flex rounded-full px-4 py-2.5 font-semibold ring-1 ring-foreground/10 transition-transform outline-none hover:-translate-y-0.5 focus-visible:ring-4 focus-visible:ring-ring/50 motion-reduce:hover:translate-y-0",
                CHIP_TONES[index % CHIP_TONES.length]
              )}
            >
              {condition.label}
            </Link>
          </li>
        ))}
      </ul>
    </Block>
  )
}
