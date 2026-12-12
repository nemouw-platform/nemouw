"use client"

import { SpecialistQueue, type QueueLoader } from "@workspace/dashboard/queue"
import { PageHeader } from "@workspace/ui/components/page-header"
import { useSearchParams } from "next/navigation"
import { useTranslations } from "next-intl"
import * as React from "react"

import { SyndicateFilter } from "@/features/specialists/syndicate-filter"
import { useSyndicates } from "@/features/specialists/use-syndicates"
import { adminApi } from "@/lib/api"

/**
 * /specialists: every specialist on Nemouw, across syndicates, those
 * waiting for review first, with their syndicate and a filter by it
 * (preset by ?syndicate=<id>, from a syndicate's page)
 */
export function SpecialistsSection() {
  const t = useTranslations("Specialists")
  const { syndicates, nameOf } = useSyndicates()
  const preset = useSearchParams().get("syndicate") ?? ""
  const [syndicateId, setSyndicateId] = React.useState(preset)
  const load = React.useCallback<QueueLoader>(
    (params, signal) =>
      adminApi.listSpecialists(
        { ...params, syndicate_id: syndicateId || undefined },
        { signal }
      ),
    [syndicateId]
  )

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("title")} description={t("description")} />
      <SpecialistQueue
        load={load}
        filterKey={syndicateId}
        filters={
          <SyndicateFilter
            syndicates={syndicates}
            value={syndicateId}
            onChange={setSyndicateId}
          />
        }
        rowDetail={(row) => nameOf(row.syndicate_id) ?? null}
      />
    </div>
  )
}
