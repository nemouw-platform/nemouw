"use client"

import type { SyndicateSummary } from "@workspace/api"
import { useLoad } from "@workspace/ui/hooks/use-load"
import * as React from "react"

import { syndicatesApi } from "@/lib/api"

/**
 * Every syndicate, loaded once: the choices of the syndicate filter, and
 * the names shown on each specialist (their row only has the id). Until it
 * loads, or if it fails, rows show no syndicate and the filter is empty.
 */
export function useSyndicates() {
  const load = useLoad((signal) => syndicatesApi.list({ signal }))
  const syndicates = React.useMemo<SyndicateSummary[]>(
    () => load.data ?? [],
    [load.data]
  )
  const names = React.useMemo(
    () => new Map(syndicates.map((s) => [s.id ?? "", s.name ?? ""])),
    [syndicates]
  )
  return { syndicates, nameOf: (id: string | undefined) => names.get(id ?? "") }
}
