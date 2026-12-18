import { cn } from "@workspace/ui/lib/utils"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import {
  filtersToQuery,
  type SearchFilters,
} from "@/features/discovery/search/search-params"
import { Link } from "@/i18n/navigation"

/** Pages shown around the current one */
const AROUND = 1

/** Links to the other pages of results: real links, so search engines follow them */
export function Pagination({
  filters,
  pageCount,
}: {
  filters: SearchFilters
  pageCount: number
}) {
  const t = useTranslations("Search.pagination")
  if (pageCount <= 1) return null
  const current = Math.min(filters.page, pageCount)
  const href = (page: number) => ({
    pathname: "/specialists",
    query: filtersToQuery({ ...filters, page }),
  })

  // 1 … 4 5 6 … 12
  const pages: (number | "gap")[] = []
  for (let page = 1; page <= pageCount; page++) {
    const near = Math.abs(page - current) <= AROUND
    if (page === 1 || page === pageCount || near) pages.push(page)
    else if (pages.at(-1) !== "gap") pages.push("gap")
  }

  const step = "flex size-10 items-center justify-center rounded-full"
  return (
    <nav
      aria-label={t("label")}
      className="flex items-center justify-center gap-1.5"
    >
      {current > 1 ? (
        <Link
          href={href(current - 1)}
          aria-label={t("previous")}
          className={cn(step, "hover:bg-muted")}
        >
          <ChevronLeftIcon aria-hidden className="size-5 rtl:-scale-x-100" />
        </Link>
      ) : (
        <span className={cn(step, "opacity-40")} aria-hidden>
          <ChevronLeftIcon className="size-5 rtl:-scale-x-100" />
        </span>
      )}
      {pages.map((page, index) =>
        page === "gap" ? (
          <span
            key={`gap-${index}`}
            aria-hidden
            className="px-1 text-muted-foreground"
          >
            …
          </span>
        ) : (
          <Link
            key={page}
            href={href(page)}
            aria-current={page === current ? "page" : undefined}
            aria-label={t("page", { page })}
            className={cn(
              step,
              "text-sm font-semibold",
              page === current
                ? "bg-primary text-primary-foreground"
                : "hover:bg-muted"
            )}
          >
            {page}
          </Link>
        )
      )}
      {current < pageCount ? (
        <Link
          href={href(current + 1)}
          aria-label={t("next")}
          className={cn(step, "hover:bg-muted")}
        >
          <ChevronRightIcon aria-hidden className="size-5 rtl:-scale-x-100" />
        </Link>
      ) : (
        <span className={cn(step, "opacity-40")} aria-hidden>
          <ChevronRightIcon className="size-5 rtl:-scale-x-100" />
        </span>
      )}
    </nav>
  )
}
