"use client"

import type { SyndicateStaffResponse } from "@workspace/api"
import { useDashboardConfig } from "../config"
import { useCrudList } from "../crud/use-crud-list"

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
  const list = useCrudList(
    (signal) => syndicates.listStaff(syndicateId, { signal }),
    staffKey,
    byOwnerThenJoined
  )
  return {
    ...list,
    staff: list.items,
    added: list.saved,
    replaced: list.saved,
  }
}

const staffKey = (member: SyndicateStaffResponse) => member.id ?? ""
