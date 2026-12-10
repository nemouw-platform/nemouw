import type { SpecialistListParams } from "@workspace/api"

/** Specialists per page of the queue */
export const QUEUE_PAGE_SIZE = 20

/** The queue's tabs, in order */
export const QUEUE_TABS = ["toReview", "verified", "rejected", "all"] as const
export type QueueTab = (typeof QUEUE_TABS)[number]

/** What one page of the queue asks the backend for */
export interface QueueQuery {
  tab: QueueTab
  /** Part of a username; "" for everyone */
  search: string
  /** From 1 */
  page: number
}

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
  const words = search.trim()
  return {
    verification_status: STATUS_BY_TAB[tab],
    // Usernames are stored lowercase, and may be typed with the @ shown
    ...(words && { search: words.replace(/^@/, "").toLowerCase() }),
    page,
    page_size: QUEUE_PAGE_SIZE,
  }
}

/** Pages needed for `total` specialists (at least one) */
export function pageCount(total: number): number {
  return Math.max(1, Math.ceil(total / QUEUE_PAGE_SIZE))
}
