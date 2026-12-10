"use client"

import { Button } from "@workspace/ui/components/button"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { useTranslations } from "next-intl"

/** Previous and next, with where you are; nothing when there is one page */
export function Pager({
  page,
  pages,
  onPage,
}: {
  page: number
  pages: number
  onPage: (page: number) => void
}) {
  const t = useTranslations("Pager")
  if (pages <= 1) return null

  return (
    <nav
      aria-label={t("pages")}
      className="flex items-center justify-between gap-3"
    >
      <Button
        variant="outline"
        size="sm"
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
      >
        <ChevronLeftIcon
          data-icon="inline-start"
          className="rtl:-scale-x-100"
        />
        {t("previous")}
      </Button>
      <p className="text-sm text-muted-foreground">
        {t("pageOf", { page, pages })}
      </p>
      <Button
        variant="outline"
        size="sm"
        disabled={page >= pages}
        onClick={() => onPage(page + 1)}
      >
        {t("next")}
        <ChevronRightIcon data-icon="inline-end" className="rtl:-scale-x-100" />
      </Button>
    </nav>
  )
}
