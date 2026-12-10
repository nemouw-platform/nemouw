"use client"

import type {
  SpecialistListParams,
  SpecialistManagementPage,
} from "@workspace/api"
import { useLoad } from "@workspace/ui/hooks/use-load"

import { queueParams, type QueueQuery } from "./review-queue"

/** Loads one page of specialists: a syndicate's, or every one (admins) */
export type QueueLoader = (
  params: SpecialistListParams,
  signal: AbortSignal
) => Promise<SpecialistManagementPage>

/**
 * One page of specialists for a tab and search: a single request, whatever
 * the number of specialists. Loads once; the caller remounts it (a React
 * key) for another tab, search, page or filter.
 */
export function useReviewQueue(load: QueueLoader, query: QueueQuery) {
  return useLoad((signal) => load(queueParams(query), signal))
}
