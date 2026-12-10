"use client"

import { useLoad } from "@workspace/ui/hooks/use-load"

import {
  queueParams,
  type QueueQuery,
} from "@/features/syndicate/review/review-queue"
import { syndicatesApi } from "@/lib/api"

/**
 * One page of the syndicate's specialists for a tab and search: a single
 * request, whatever the syndicate's size. Loads once; the caller remounts
 * it (a React key) for another tab, search or page.
 */
export function useReviewQueue(syndicateId: string, query: QueueQuery) {
  return useLoad((signal) =>
    syndicatesApi.listSpecialists(syndicateId, queueParams(query), { signal })
  )
}
