import { ArrowRightIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { Block, pillButtonClass } from "@/components/public/blocks"
import { LeafMark } from "@/components/public/leaf-mark"
import {
  buildDotMap,
  LEBANON_OUTLINE,
  LebanonMap,
  PLACEHOLDER_PLACES,
  roundedTotal,
} from "@/features/home/lebanon-map"
import { SectionHeading } from "@/features/home/section-heading"
import { Link } from "@/i18n/navigation"

/**
 * The page's last word: specialists across Lebanon, on a map, and the way
 * to the search. The figures are placeholders until the API gives them.
 */
export function AcrossLebanon() {
  const t = useTranslations("Home.lebanon")
  const map = buildDotMap(LEBANON_OUTLINE, PLACEHOLDER_PLACES)

  return (
    <Block
      tone="soft"
      aria-labelledby="lebanon-title"
      className="relative isolate grid gap-12 overflow-hidden bg-linear-to-br from-secondary via-secondary to-warm sm:px-14 sm:py-14 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center lg:gap-8"
    >
      <LeafMark className="pointer-events-none absolute -start-20 -bottom-28 -z-10 h-[30rem] text-primary/[0.06] rtl:-scale-x-100" />
      <div className="flex flex-col items-start gap-8">
        <SectionHeading
          id="lebanon-title"
          eyebrow={t("eyebrow")}
          title={t("title")}
          description={t("description")}
        />
        <Link href="/specialists" className={pillButtonClass("dark")}>
          {t("cta")}
          <ArrowRightIcon className="rtl:rotate-180" aria-hidden />
        </Link>
      </div>
      <LebanonMap map={map} total={roundedTotal(PLACEHOLDER_PLACES)} />
    </Block>
  )
}
