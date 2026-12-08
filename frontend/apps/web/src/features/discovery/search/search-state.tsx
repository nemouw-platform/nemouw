"use client"

import { cn } from "@workspace/ui/lib/utils"
import * as React from "react"

import {
  changeFilters,
  filtersToQuery,
  type SearchFilters,
} from "@/features/discovery/search/search-params"
import { useRouter } from "@/i18n/navigation"

interface SearchState {
  /** The filters the results on screen are for */
  filters: SearchFilters
  /** Search again with these changes (from the first page) */
  apply: (change: Partial<SearchFilters>) => void
  /** Search again with exactly these filters, e.g. a page change */
  replace: (filters: SearchFilters) => void
  /** The next results are on their way */
  isPending: boolean
}

const SearchContext = React.createContext<SearchState | null>(null)

/**
 * The search page's state lives in its URL: changing a filter loads the URL
 * for the new search, which the server renders. Meanwhile the old results
 * stay, dimmed.
 */
export function SearchProvider({
  filters,
  children,
}: {
  filters: SearchFilters
  children: React.ReactNode
}) {
  const router = useRouter()
  const [isPending, startTransition] = React.useTransition()

  const value = React.useMemo<SearchState>(() => {
    const replace = (next: SearchFilters) =>
      startTransition(() =>
        router.push(
          { pathname: "/specialists", query: filtersToQuery(next) },
          { scroll: false }
        )
      )
    return {
      filters,
      replace,
      apply: (change) => replace(changeFilters(filters, change)),
      isPending,
    }
  }, [filters, isPending, router])

  return <SearchContext value={value}>{children}</SearchContext>
}

export function useSearch(): SearchState {
  const value = React.useContext(SearchContext)
  if (!value) throw new Error("useSearch must be used inside SearchProvider")
  return value
}

/** The results, dimmed and marked busy while the next ones load */
export function PendingResults({ children }: { children: React.ReactNode }) {
  const { isPending } = useSearch()
  return (
    <div
      aria-busy={isPending}
      className={cn(
        "transition-opacity",
        isPending && "pointer-events-none opacity-60"
      )}
    >
      {children}
    </div>
  )
}
