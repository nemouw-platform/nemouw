"use client"

import type { SpecialistManagementRow } from "@workspace/api"
import { EmptyState } from "@workspace/ui/components/data-list"
import { ClipboardCheckIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { PagedList } from "../paged-list/paged-list"
import { QueueRow } from "./queue-row"
import { QUEUE_TABS, queueParams, type QueueLoader } from "./review-queue"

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
  filterKey,
  filters,
  rowDetail,
}: SpecialistQueueProps) {
  const t = useTranslations("Review.queue")

  return (
    <PagedList
      tabs={QUEUE_TABS.map((tab) => ({
        value: tab,
        label: t(`filter.${tab}`),
      }))}
      tabsLabel={t("filters")}
      search={{ label: t("searchLabel"), placeholder: t("searchPlaceholder") }}
      load={(query, signal) => load(queueParams(query), signal)}
      filterKey={filterKey}
      filters={filters}
      getKey={(row) => row.id ?? ""}
      renderRow={(row) => <QueueRow row={row} detail={rowDetail?.(row)} />}
      empty={(query) => (
        <EmptyState
          icon={ClipboardCheckIcon}
          title={
            query.search
              ? t("noMatch", { search: query.search })
              : t(`empty.${query.tab}`)
          }
        />
      )}
    />
  )
}
