"use client"

import { Button } from "@workspace/ui/components/button"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@workspace/ui/components/popover"
import { cn } from "@workspace/ui/lib/utils"
import { ChevronDownIcon } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import * as React from "react"

import {
  clearedBy,
  pickedBy,
  type FilterDef,
  type FilterOptions,
} from "@/features/discovery/search/filters/filter-defs"
import { useSearch } from "@/features/discovery/search/search-state"

/** The look of a filter pill; filled while its filter narrows the search */
export function pillClass(active: boolean) {
  return cn(
    "inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold whitespace-nowrap ring-1 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-4",
    active
      ? "bg-primary text-primary-foreground ring-primary"
      : "bg-card ring-foreground/15 hover:bg-muted"
  )
}

/**
 * One filter as a pill. It opens a small panel to change the filter, which
 * applies on "Show results" (so a few changes make one search).
 */
export function FilterPill({
  def,
  options,
}: {
  def: FilterDef
  options: FilterOptions
}) {
  const t = useTranslations("Search.filters")
  const locale = useLocale()
  const { filters, apply } = useSearch()
  const [open, setOpen] = React.useState(false)
  const [draft, setDraft] = React.useState(filters)
  const summary = def.summary(filters, { t, locale, options })
  const label = t(def.id as "conditions")

  const finish = (change: Parameters<typeof apply>[0]) => {
    apply(change)
    setOpen(false)
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        // Start from the search on screen every time it opens
        if (next) setDraft(filters)
        setOpen(next)
      }}
    >
      <PopoverTrigger className={pillClass(summary !== null)}>
        {summary ?? label}
        <ChevronDownIcon aria-hidden />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 gap-4 p-4">
        <PopoverTitle className="text-base font-semibold">{label}</PopoverTitle>
        <def.Control
          draft={draft}
          onChange={(change) => setDraft((d) => ({ ...d, ...change }))}
          options={options}
        />
        <div className="flex justify-end gap-2 border-t pt-3">
          <Button variant="ghost" onClick={() => finish(clearedBy(def))}>
            {t("clear")}
          </Button>
          <Button onClick={() => finish(pickedBy(def, draft))}>
            {t("show")}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
