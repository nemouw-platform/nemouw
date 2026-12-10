"use client"

import { SpecialistQueue, type QueueLoader } from "@workspace/dashboard/queue"
import { PageHeader } from "@workspace/ui/components/page-header"
import { useTranslations } from "next-intl"
import * as React from "react"

import { useSyndicate } from "@/features/syndicate/me/syndicate-provider"
import { syndicatesApi } from "@/lib/api"

/** /syndicate: the specialists who chose this syndicate, to review */
export function QueueSection() {
  const t = useTranslations("Syndicate.queue")
  const { syndicate } = useSyndicate()
  const syndicateId = syndicate.id ?? ""
  const load = React.useCallback<QueueLoader>(
    (params, signal) =>
      syndicatesApi.listSpecialists(syndicateId, params, { signal }),
    [syndicateId]
  )

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("title")}
        description={t("description", { syndicate: syndicate.name ?? "" })}
      />
      <SpecialistQueue load={load} />
    </div>
  )
}
