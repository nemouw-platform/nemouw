"use client"

import type { SyndicateStaffResponse } from "@workspace/api"
import { useLoad } from "@workspace/ui/hooks/use-load"
import * as React from "react"

import { useDashboardConfig } from "../config"

/** The owner first, then everyone else as they joined */
function byOwnerThenJoined(
  a: SyndicateStaffResponse,
  b: SyndicateStaffResponse
): number {
  if (a.is_owner !== b.is_owner) return a.is_owner ? -1 : 1
  return (a.created_at ?? "").localeCompare(b.created_at ?? "")
}

/**
 * The syndicate's staff, kept in step with what changes here (invites,
 * titles, emails, removals) without loading the list again; a new owner
 * changes two rows, so that reloads (`retry`)
 */
export function useStaff(syndicateId: string) {
  const { syndicates } = useDashboardConfig()
  const [staff, setStaff] = React.useState<SyndicateStaffResponse[] | null>(
    null
  )
  const load = useLoad(
    (signal) => syndicates.listStaff(syndicateId, { signal }),
    { onSuccess: (list) => setStaff([...list].sort(byOwnerThenJoined)) }
  )

  const added = React.useCallback(
    (member: SyndicateStaffResponse) =>
      setStaff((current) => current && [...current, member]),
    []
  )
  const replaced = React.useCallback(
    (member: SyndicateStaffResponse) =>
      setStaff(
        (current) =>
          current && current.map((m) => (m.id === member.id ? member : m))
      ),
    []
  )
  const removed = React.useCallback(
    (id: string) =>
      setStaff((current) => current && current.filter((m) => m.id !== id)),
    []
  )

  return { ...load, staff, added, replaced, removed }
}
