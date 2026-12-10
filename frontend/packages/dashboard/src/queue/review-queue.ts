import type {
  SpecialistListParams,
  SpecialistManagementPage,
} from "@workspace/api"

import {
  PAGE_SIZE,
  searchParam,
  type PagedQuery,
} from "../paged-list/paged-query"

/** Loads one page of specialists: a syndicate's, or every one (admins) */
export type QueueLoader = (
  params: SpecialistListParams,
  signal: AbortSignal
) => Promise<SpecialistManagementPage>

/** The queue's tabs, in order */
export const QUEUE_TABS = ["toReview", "verified", "rejected", "all"] as const
export type QueueTab = (typeof QUEUE_TABS)[number]

/** One page of the queue: a tab, a search and the page */
export type QueueQuery = PagedQuery<QueueTab>

const STATUS_BY_TAB: Record<
  QueueTab,
  SpecialistListParams["verification_status"]
> = {
  // Not verified yet; a verified specialist's new credentials show as a
  // count on their row in the other tabs
  toReview: "pending",
  verified: "active",
  rejected: "rejected",
  all: undefined,
}

/** The backend's filters for one page of the queue */
export function queueParams({
  tab,
  search,
  page,
}: QueueQuery): SpecialistListParams {
  return {
    verification_status: STATUS_BY_TAB[tab],
    // The backend ignores case; a username may be typed with the @ shown
    ...searchParam(search.trim().replace(/^@/, "")),
    page,
    page_size: PAGE_SIZE,
  }
}
