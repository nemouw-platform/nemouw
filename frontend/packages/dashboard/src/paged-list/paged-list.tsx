"use client"

import { generalErrorMessage } from "@workspace/auth/forms"
import { DataList } from "@workspace/ui/components/data-list"
import { SearchField } from "@workspace/ui/components/search-field"
import { Tabs, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"
import { useLoad } from "@workspace/ui/hooks/use-load"
import { useTranslations } from "next-intl"
import * as React from "react"

import { LoadError } from "../components/load-error"
import { pageCount, type Page, type PagedQuery } from "./paged-query"
import { Pager } from "./pager"
import { usePagedQuery } from "./use-paged-query"

export interface PagedListProps<TTab extends string, TRow> {
  /** The tabs, in order; the first is shown first */
  tabs: readonly { value: TTab; label: string }[]
  /** Names the tabs for screen readers, e.g. "Show" */
  tabsLabel: string
  search: { label: string; placeholder: string }
  /** Loads one page for a tab, search and page */
  load: (query: PagedQuery<TTab>, signal: AbortSignal) => Promise<Page<TRow>>
  /**
   * Names the area's own filters: when it changes, the list loads again
   * from page 1
   */
  filterKey?: string
  /** The area's own filters, beside the search */
  filters?: React.ReactNode
  getKey: (row: TRow) => string
  renderRow: (row: TRow) => React.ReactNode
  /** Shown when a page has no rows, e.g. an EmptyState */
  empty: (query: PagedQuery<TTab>) => React.ReactNode
}

/**
 * A list the backend pages: tabs, a search, the area's filters, then one
 * page of rows with the way to the next. Specialists and accounts use it.
 */
export function PagedList<TTab extends string, TRow>({
  tabs,
  tabsLabel,
  search,
  load,
  filterKey = "",
  filters,
  getKey,
  renderRow,
  empty,
}: PagedListProps<TTab, TRow>) {
  const state = usePagedQuery(tabs[0]!.value, filterKey)
  const { query } = state

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          value={query.tab}
          onValueChange={(tab) => state.setTab(tab as TTab)}
        >
          <TabsList aria-label={tabsLabel}>
            {tabs.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value} className="px-3">
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
          {filters}
          <SearchField
            value={state.typed}
            onChange={state.type}
            onSubmit={state.submitSearch}
            placeholder={search.placeholder}
            label={search.label}
            className="sm:w-72"
          />
        </div>
      </div>
      {/* A fresh load for each tab, search, page and filter */}
      <PagedResults
        key={`${query.tab}|${query.search}|${query.page}|${filterKey}`}
        load={load}
        query={query}
        label={tabs.find((tab) => tab.value === query.tab)?.label}
        getKey={getKey}
        renderRow={renderRow}
        empty={empty}
        onPage={state.setPage}
      />
    </div>
  )
}

/** One page of the list, with the way to the next and previous pages */
function PagedResults<TTab extends string, TRow>({
  load,
  query,
  label,
  getKey,
  renderRow,
  empty,
  onPage,
}: Pick<
  PagedListProps<TTab, TRow>,
  "load" | "getKey" | "renderRow" | "empty"
> & {
  query: PagedQuery<TTab>
  label?: string
  onPage: (page: number) => void
}) {
  const tFormErrors = useTranslations("Form.errors")
  const result = useLoad((signal) => load(query, signal))

  if (result.failed) {
    return (
      <LoadError
        message={generalErrorMessage(result.error, tFormErrors)}
        onRetry={result.retry}
      />
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <DataList
        label={label}
        loading={result.isLoading}
        items={result.data?.data ?? []}
        getKey={getKey}
        className="gap-3"
        empty={empty(query)}
        renderCard={renderRow}
      />
      <Pager
        page={query.page}
        pages={pageCount(result.data?.total ?? 0)}
        onPage={onPage}
      />
    </div>
  )
}
