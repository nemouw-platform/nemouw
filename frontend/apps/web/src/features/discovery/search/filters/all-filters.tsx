"use client"

import { localeDirection, type Locale } from "@workspace/i18n"
import { Button } from "@workspace/ui/components/button"
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@workspace/ui/components/sheet"
import { SlidersHorizontalIcon } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import * as React from "react"

import {
  clearedBy,
  FILTER_DEFS,
  type FilterOptions,
} from "@/features/discovery/search/filters/filter-defs"
import { pillClass } from "@/features/discovery/search/filters/filter-pill"
import { activeFilterCount } from "@/features/discovery/search/search-params"
import { useSearch } from "@/features/discovery/search/search-state"

/** Every filter in one side panel, applied together on "Show results" */
export function AllFilters({ options }: { options: FilterOptions }) {
  const t = useTranslations("Search.filters")
  const tCommon = useTranslations("Common")
  const locale = useLocale() as Locale
  const { filters, replace } = useSearch()
  const [open, setOpen] = React.useState(false)
  const [draft, setDraft] = React.useState(filters)
  const count = activeFilterCount(filters)
  const clearAll = Object.assign({}, ...FILTER_DEFS.map(clearedBy))

  const finish = (next: typeof filters) => {
    replace({ ...next, page: 1 })
    setOpen(false)
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (next) setDraft(filters)
        setOpen(next)
      }}
    >
      <SheetTrigger className={pillClass(count > 0)}>
        <SlidersHorizontalIcon aria-hidden />
        {count > 0 ? t("allCount", { count }) : t("all")}
      </SheetTrigger>
      <SheetContent
        // The panel slides in from the reading end: right, or left in Arabic
        side={localeDirection(locale) === "rtl" ? "left" : "right"}
        closeLabel={tCommon("close")}
        className="w-full gap-0 sm:max-w-md"
      >
        <SheetHeader className="border-b p-5">
          <SheetTitle className="text-lg font-semibold">
            {t("allTitle")}
          </SheetTitle>
        </SheetHeader>
        <div className="flex flex-1 flex-col gap-7 overflow-y-auto p-5">
          {FILTER_DEFS.map((def) => (
            <section key={def.id} className="flex flex-col gap-3">
              <h3 className="font-semibold">{t(def.id as "conditions")}</h3>
              <def.Control
                draft={draft}
                onChange={(change) => setDraft((d) => ({ ...d, ...change }))}
                options={options}
              />
            </section>
          ))}
        </div>
        <SheetFooter className="flex-row justify-between gap-2 border-t p-4">
          <Button
            variant="ghost"
            onClick={() => finish({ ...draft, ...clearAll })}
          >
            {t("clearAll")}
          </Button>
          <Button onClick={() => finish(draft)}>{t("show")}</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
