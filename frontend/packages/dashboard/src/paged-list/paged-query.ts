/** Rows per page of a paged list */
export const PAGE_SIZE = 20

/** What one page of a list asks the backend for */
export interface PagedQuery<TTab extends string> {
  tab: TTab
  /** What was searched; "" for everyone */
  search: string
  /** From 1 */
  page: number
}

/** A page of results, as the backend's list endpoints send them */
export interface Page<TRow> {
  data?: TRow[]
  total?: number
}

/** Pages needed for `total` rows (at least one) */
export function pageCount(total: number): number {
  return Math.max(1, Math.ceil(total / PAGE_SIZE))
}

/** The search as the backend should get it: trimmed, or left out when blank */
export function searchParam(search: string): { search?: string } {
  const words = search.trim()
  return words ? { search: words } : {}
}
