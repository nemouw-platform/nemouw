import type { Locale } from "@workspace/i18n"
import { SearchXIcon } from "lucide-react"
import { getTranslations } from "next-intl/server"

import { Block, Display } from "@/components/public/blocks"
import { LeafMark } from "@/components/public/leaf-mark"
import { loadLookups } from "@/features/discovery/load-lookups"
import { FilterBar } from "@/features/discovery/search/filters/filter-bar"
import type { FilterOptions } from "@/features/discovery/search/filters/filter-defs"
import { loadSearch } from "@/features/discovery/search/load-search"
import { Pagination } from "@/features/discovery/search/pagination"
import { ResultCard } from "@/features/discovery/search/result-card"
import { ResultsHeader } from "@/features/discovery/search/results"
import { SearchBar } from "@/features/discovery/search/search-bar"
import {
  PAGE_SIZE,
  type SearchFilters,
} from "@/features/discovery/search/search-params"
import {
  PendingResults,
  SearchProvider,
} from "@/features/discovery/search/search-state"
import { Link } from "@/i18n/navigation"
import { localizedLabel } from "@/lib/localized-label"

/** /specialists: the search box, the filters, and a page of results */
export async function SearchView({
  filters,
  locale,
}: {
  filters: SearchFilters
  locale: Locale
}) {
  const [results, lookups] = await Promise.all([
    loadSearch(filters, locale),
    loadLookups(),
  ])
  const t = await getTranslations("Search")

  const label = (item: Parameters<typeof localizedLabel>[0]) =>
    localizedLabel(item, locale)
  const byLabel = (a: { label: string }, b: { label: string }) =>
    a.label.localeCompare(b.label, locale)
  const options: FilterOptions = {
    conditions: lookups.conditions
      .filter((c) => c.is_active !== false)
      .map((c) => ({ id: c.id ?? "", label: label(c) }))
      .sort(byLabel),
    specialties: lookups.specialties
      .filter((s) => s.is_active !== false)
      .map((s) => ({ id: s.id ?? "", label: label(s) }))
      .sort(byLabel),
  }
  const conditionName = new Map(options.conditions.map((c) => [c.id, c.label]))
  const specialtyName = new Map(options.specialties.map((s) => [s.id, s.label]))
  const total = results.total ?? 0
  const specialists = results.data ?? []

  return (
    <SearchProvider filters={filters}>
      <div className="flex flex-col gap-5">
        <Block
          tone="brand"
          className="relative flex flex-col gap-6 overflow-hidden bg-linear-to-br from-brand from-45% to-highlight/70 pb-4 sm:pb-6 rtl:bg-linear-to-bl"
        >
          <LeafMark className="pointer-events-none absolute -end-6 -bottom-16 h-72 text-white/[0.07] sm:-end-4 sm:h-96 rtl:-scale-x-100" />
          <div className="relative flex flex-col gap-3">
            <Display as="h1" size="xl">
              {t("title")}
            </Display>
            <p className="max-w-2xl text-base text-pretty text-brand-foreground/85 sm:text-lg">
              {t("description")}
            </p>
          </div>
          <div className="relative">
            <SearchBar />
          </div>
        </Block>

        <FilterBar options={options} />

        <PendingResults>
          <div className="flex flex-col gap-4">
            <ResultsHeader total={total} />
            {specialists.length === 0 ? (
              <Block
                tone="soft"
                className="flex flex-col items-center gap-4 text-center"
              >
                <SearchXIcon
                  aria-hidden
                  className="size-10 text-muted-foreground"
                />
                <Display as="h2" size="lg">
                  {t("results.emptyTitle")}
                </Display>
                <p className="max-w-md text-pretty text-muted-foreground">
                  {t("results.emptyDescription")}
                </p>
                <Link
                  href="/specialists"
                  className="inline-flex h-12 items-center rounded-full bg-foreground px-6 font-bold text-background hover:bg-foreground/85"
                >
                  {t("results.startOver")}
                </Link>
              </Block>
            ) : (
              <ul className="flex flex-col gap-3">
                {specialists.map((result) => (
                  <li key={result.id}>
                    <ResultCard
                      result={result}
                      specialty={specialtyName.get(result.specialty_id ?? "")}
                      conditions={(result.treated_condition_ids ?? [])
                        .map((id) => conditionName.get(id))
                        .filter((name) => name !== undefined)}
                    />
                  </li>
                ))}
              </ul>
            )}
            <Pagination
              filters={filters}
              pageCount={Math.ceil(total / PAGE_SIZE)}
            />
          </div>
        </PendingResults>
      </div>
    </SearchProvider>
  )
}
