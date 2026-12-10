"use client"

import type { SpecialistManagementRow } from "@workspace/api"
import { generalErrorMessage } from "@workspace/auth/forms"
import { Button } from "@workspace/ui/components/button"
import { DataList, EmptyState } from "@workspace/ui/components/data-list"
import { Input } from "@workspace/ui/components/input"
import { Tabs, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ClipboardCheckIcon,
  SearchIcon,
} from "lucide-react"
import { useTranslations } from "next-intl"
import * as React from "react"

import { LoadError } from "../components/load-error"
import { QueueRow } from "./queue-row"
import {
  pageCount,
  QUEUE_TABS,
  type QueueQuery,
  type QueueTab,
} from "./review-queue"
import { useReviewQueue, type QueueLoader } from "./use-review-queue"

interface SpecialistQueueProps {
  /** Loads a page: a syndicate's specialists, or every one */
  load: QueueLoader
  /**
   * Names the area's own filters (e.g. the admin's syndicate): when it
   * changes, the queue loads again from page 1
   */
  filterKey?: string
  /** The area's own filters, beside the search */
  filters?: React.ReactNode
  /** A short fact under a row's status, e.g. the specialist's syndicate */
  rowDetail?: (row: SpecialistManagementRow) => string | null
}

/**
 * The review queue: specialists by status, those not verified yet first, a
 * page at a time, with a search by name, username or member number
 */
export function SpecialistQueue({
  load,
  filterKey = "",
  filters,
  rowDetail,
}: SpecialistQueueProps) {
  const t = useTranslations("Review.queue")
  const [query, setQuery] = React.useState<QueueQuery>({
    tab: "toReview",
    search: "",
    page: 1,
  })
  const [typed, setTyped] = React.useState("")
  // Another filter outside the queue: back to the first page
  const [lastFilterKey, setLastFilterKey] = React.useState(filterKey)
  if (filterKey !== lastFilterKey) {
    setLastFilterKey(filterKey)
    setQuery((q) => ({ ...q, page: 1 }))
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          value={query.tab}
          onValueChange={(tab) =>
            setQuery((q) => ({ ...q, tab: tab as QueueTab, page: 1 }))
          }
        >
          <TabsList aria-label={t("filters")}>
            {QUEUE_TABS.map((tab) => (
              <TabsTrigger key={tab} value={tab} className="px-3">
                {t(`filter.${tab}`)}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
          {filters}
          <form
            role="search"
            className="relative w-full sm:w-72"
            onSubmit={(event) => {
              event.preventDefault()
              setQuery((q) => ({ ...q, search: typed, page: 1 }))
            }}
          >
            <SearchIcon
              aria-hidden
              className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              value={typed}
              onChange={(event) => {
                setTyped(event.target.value)
                // Cleared: everyone again, without pressing Enter
                if (event.target.value === "") {
                  setQuery((q) => ({ ...q, search: "", page: 1 }))
                }
              }}
              placeholder={t("searchPlaceholder")}
              aria-label={t("searchLabel")}
              className="h-9 bg-card ps-9"
            />
          </form>
        </div>
      </div>
      {/* A fresh load for each tab, search, page and filter */}
      <QueueResults
        key={`${query.tab}|${query.search}|${query.page}|${filterKey}`}
        load={load}
        query={query}
        rowDetail={rowDetail}
        onPage={(page) => setQuery((q) => ({ ...q, page }))}
      />
    </div>
  )
}

/** One page of the queue, with the way to the next and previous pages */
function QueueResults({
  load,
  query,
  rowDetail,
  onPage,
}: {
  load: QueueLoader
  query: QueueQuery
  rowDetail?: (row: SpecialistManagementRow) => string | null
  onPage: (page: number) => void
}) {
  const t = useTranslations("Review.queue")
  const tFormErrors = useTranslations("Form.errors")
  const queue = useReviewQueue(load, query)

  if (queue.failed) {
    return (
      <LoadError
        message={generalErrorMessage(queue.error, tFormErrors)}
        onRetry={queue.retry}
      />
    )
  }
  const rows = queue.data?.data ?? []
  const pages = pageCount(queue.data?.total ?? 0)

  return (
    <div className="flex flex-col gap-4">
      <DataList
        label={t(`filter.${query.tab}`)}
        loading={queue.isLoading}
        items={rows}
        getKey={(row) => row.id ?? ""}
        className="gap-3"
        empty={
          <EmptyState
            icon={ClipboardCheckIcon}
            title={
              query.search
                ? t("noMatch", { search: query.search })
                : t(`empty.${query.tab}`)
            }
          />
        }
        renderCard={(row) => <QueueRow row={row} detail={rowDetail?.(row)} />}
      />
      {pages > 1 && (
        <nav
          aria-label={t("pages")}
          className="flex items-center justify-between gap-3"
        >
          <Button
            variant="outline"
            size="sm"
            disabled={query.page <= 1}
            onClick={() => onPage(query.page - 1)}
          >
            <ChevronLeftIcon
              data-icon="inline-start"
              className="rtl:-scale-x-100"
            />
            {t("previous")}
          </Button>
          <p className="text-sm text-muted-foreground">
            {t("pageOf", { page: query.page, pages })}
          </p>
          <Button
            variant="outline"
            size="sm"
            disabled={query.page >= pages}
            onClick={() => onPage(query.page + 1)}
          >
            {t("next")}
            <ChevronRightIcon
              data-icon="inline-end"
              className="rtl:-scale-x-100"
            />
          </Button>
        </nav>
      )}
    </div>
  )
}
