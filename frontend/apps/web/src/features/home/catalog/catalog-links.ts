import {
  localizedLabel,
  type Locale,
  type LocalizedLabels,
} from "@workspace/i18n"

import {
  filtersToQuery,
  NO_FILTERS,
  type SearchFilters,
} from "@/features/discovery/search/search-params"

export interface CatalogLink {
  id: string
  label: string
  description?: string | null
  /** The search, narrowed to it */
  href: { pathname: "/specialists"; query: Record<string, string> }
}

/** Active items, named in the page's language, A to Z, each with its search */
export function toCatalogLinks(
  items: readonly (LocalizedLabels & {
    id?: string
    description?: string | null
    is_active?: boolean
  })[],
  locale: Locale,
  filterFor: (id: string) => Partial<SearchFilters>
): CatalogLink[] {
  return items
    .filter((item) => item.id && item.is_active !== false)
    .map((item) => ({
      id: item.id ?? "",
      label: localizedLabel(item, locale),
      description: item.description,
      href: {
        pathname: "/specialists" as const,
        query: filtersToQuery({ ...NO_FILTERS, ...filterFor(item.id ?? "") }),
      },
    }))
    .sort((a, b) => a.label.localeCompare(b.label, locale))
}
