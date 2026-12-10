"use client"

import type { SpecialistManagementRow } from "@workspace/api"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { DataList, EmptyState } from "@workspace/ui/components/data-list"
import { Input } from "@workspace/ui/components/input"
import { Tabs, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"
import {
  BanIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClipboardCheckIcon,
  SearchIcon,
} from "lucide-react"
import { useTranslations } from "next-intl"
import * as React from "react"

import { LoadError } from "@/components/load-error"
import { PageHeader } from "@workspace/ui/components/page-header"
import { StatusBadge } from "@/features/dashboard/status-badge"
import { useSyndicate } from "@/features/syndicate/me/syndicate-provider"
import {
  pageCount,
  QUEUE_TABS,
  type QueueQuery,
  type QueueTab,
} from "@/features/syndicate/review/review-queue"
import { useReviewQueue } from "@/features/syndicate/review/use-review-queue"
import { specialistReviewPath } from "@/features/syndicate/sections"
import { SpecialistIdentity } from "@/features/syndicate/specialist/specialist-identity"
import { Link } from "@/i18n/navigation"
import { generalErrorMessage } from "@workspace/auth/forms"

/**
 * The review queue: the syndicate's specialists by status, the ones not
 * verified yet first, a page at a time, with a search by name, username
 * or member number
 */
export function QueueSection() {
  const t = useTranslations("Syndicate.queue")
  const { syndicate } = useSyndicate()
  const [query, setQuery] = React.useState<QueueQuery>({
    tab: "toReview",
    search: "",
    page: 1,
  })
  const [typed, setTyped] = React.useState("")

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("title")}
        description={t("description", { syndicate: syndicate.name ?? "" })}
      />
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
      {/* A fresh load for each tab, search and page */}
      <QueueResults
        key={`${query.tab}|${query.search}|${query.page}`}
        syndicateId={syndicate.id ?? ""}
        query={query}
        onPage={(page) => setQuery((q) => ({ ...q, page }))}
      />
    </div>
  )
}

/** One page of the queue, with the way to the next and previous pages */
function QueueResults({
  syndicateId,
  query,
  onPage,
}: {
  syndicateId: string
  query: QueueQuery
  onPage: (page: number) => void
}) {
  const t = useTranslations("Syndicate.queue")
  const tFormErrors = useTranslations("Form.errors")
  const queue = useReviewQueue(syndicateId, query)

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
        renderCard={(row) => <QueueRow row={row} />}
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

/** A specialist in the queue: who, their status, what waits for review */
function QueueRow({ row }: { row: SpecialistManagementRow }) {
  const t = useTranslations("Syndicate.queue")
  const tStatus = useTranslations("Syndicate.status")
  const status = row.verification_status ?? "pending"
  const pending = row.pending_credentials_count ?? 0

  return (
    <Link
      href={specialistReviewPath(row.id ?? "")}
      className="group flex items-center gap-4 rounded-xl bg-card p-4 ring-1 ring-foreground/10 transition-colors outline-none hover:bg-muted/40 focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <SpecialistIdentity specialist={row} />
      <span className="ms-auto flex shrink-0 flex-col items-end gap-1.5">
        <span className="flex flex-wrap justify-end gap-1.5">
          {row.user_status === "suspended" && (
            <Badge variant="destructive">
              <BanIcon data-icon="inline-start" />
              {tStatus("suspended")}
            </Badge>
          )}
          <StatusBadge status={status}>{tStatus(status)}</StatusBadge>
        </span>
        <span className="text-xs text-muted-foreground">
          {pending > 0
            ? t("pendingCredentials", { count: pending })
            : t("noCredentialsWaiting")}
        </span>
      </span>
      <ChevronRightIcon
        aria-hidden
        className="size-4 shrink-0 text-muted-foreground rtl:-scale-x-100"
      />
    </Link>
  )
}
