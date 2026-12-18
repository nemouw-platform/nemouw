"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { useTranslations } from "next-intl"

import {
  clearedBy,
  FILTER_DEFS,
} from "@/features/discovery/search/filters/filter-defs"
import {
  activeFilterCount,
  SORTS,
  type SortKey,
} from "@/features/discovery/search/search-params"
import { useSearch } from "@/features/discovery/search/search-state"

/** How many matched (and a way to drop the filters), and their order */
export function ResultsHeader({ total }: { total: number }) {
  const t = useTranslations("Search")
  const { filters, apply } = useSearch()
  // Distance needs a point to measure from ("Near me")
  const sorts = SORTS.filter((sort) => sort !== "distance" || filters.near)
  const items = sorts.map((sort) => ({ value: sort, label: t(`sort.${sort}`) }))

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <p role="status" className="font-semibold">
          {t("results.count", { count: total })}
        </p>
        {activeFilterCount(filters) > 0 && (
          <button
            type="button"
            onClick={() =>
              apply(Object.assign({}, ...FILTER_DEFS.map(clearedBy)))
            }
            className="text-sm font-semibold text-primary underline-offset-4 hover:underline dark:text-brand-accent"
          >
            {t("filters.clearAll")}
          </button>
        )}
      </div>
      <label className="flex items-center gap-2 text-sm">
        <span className="text-muted-foreground">{t("sort.label")}</span>
        <Select
          items={items}
          value={filters.sort}
          onValueChange={(sort) => sort && apply({ sort: sort as SortKey })}
        >
          <SelectTrigger className="h-10 min-w-44 rounded-full bg-card px-4">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {items.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </label>
    </div>
  )
}
