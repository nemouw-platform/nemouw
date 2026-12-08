"use client"

import { useTranslations } from "next-intl"

import { AllFilters } from "@/features/discovery/search/filters/all-filters"
import {
  FILTER_DEFS,
  type FilterOptions,
} from "@/features/discovery/search/filters/filter-defs"
import { FilterPill } from "@/features/discovery/search/filters/filter-pill"

/**
 * The row of filters under the search box: "All filters", then one pill per
 * filter (scrolling sideways on phones)
 */
export function FilterBar({ options }: { options: FilterOptions }) {
  const t = useTranslations("Search.filters")

  return (
    <div
      role="toolbar"
      aria-label={t("label")}
      // Bleeds to the screen's edges on phones so the row can scroll under them
      className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
    >
      <AllFilters options={options} />
      {FILTER_DEFS.map((def) => (
        <FilterPill key={def.id} def={def} options={options} />
      ))}
    </div>
  )
}
