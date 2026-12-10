"use client"

import * as React from "react"

import type { PagedQuery } from "./paged-query"

/**
 * The tab, search and page a paged list shows. A new tab, search or outside
 * filter (`filterKey`) goes back to page 1; the search box's text applies
 * on Enter, and clearing it shows everyone again at once.
 */
export function usePagedQuery<TTab extends string>(
  firstTab: TTab,
  filterKey: string
) {
  const [query, setQuery] = React.useState<PagedQuery<TTab>>({
    tab: firstTab,
    search: "",
    page: 1,
  })
  const [typed, setTyped] = React.useState("")

  const [lastFilterKey, setLastFilterKey] = React.useState(filterKey)
  if (filterKey !== lastFilterKey) {
    setLastFilterKey(filterKey)
    setQuery((q) => ({ ...q, page: 1 }))
  }

  return {
    query,
    typed,
    setTab: (tab: TTab) => setQuery((q) => ({ ...q, tab, page: 1 })),
    type: (value: string) => {
      setTyped(value)
      if (value === "") setQuery((q) => ({ ...q, search: "", page: 1 }))
    },
    submitSearch: () => setQuery((q) => ({ ...q, search: typed, page: 1 })),
    setPage: (page: number) => setQuery((q) => ({ ...q, page })),
  }
}
