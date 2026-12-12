"use client"

import type { AnalyticsDailyRow } from "@workspace/api"
import { generalErrorMessage } from "@workspace/auth/forms"
import { LoadError } from "@workspace/dashboard/components"
import { Alert, AlertDescription } from "@workspace/ui/components/alert"
import { PageHeader } from "@workspace/ui/components/page-header"
import { Skeleton } from "@workspace/ui/components/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table"
import { Tabs, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"
import { useRequest } from "@workspace/ui/hooks/use-request"
import { cn } from "@workspace/ui/lib/utils"
import { InfoIcon } from "lucide-react"
import { useFormatter, useTranslations } from "next-intl"
import * as React from "react"

import { useSpecialist } from "@/features/specialists/me/specialist-provider"
import { specialistsApi } from "@/lib/api"

import { DayColumns } from "./day-columns"
import { dayDate, rangeStart, STAT_RANGES, type StatRange } from "./ranges"
import { StatTiles } from "./stat-tiles"

/**
 * /dashboard/statistics: how often patients opened the profile and tapped
 * WhatsApp, over the last 7, 30 or 90 days, as figures, a chart per day and
 * a table
 */
export function StatsSection() {
  const t = useTranslations("Stats")
  const tFormErrors = useTranslations("Form.errors")
  const { specialist } = useSpecialist()
  const [range, setRange] = React.useState<StatRange>(30)
  const request = useRequest(
    (signal, days: StatRange) =>
      specialistsApi.analytics({ start_date: rangeStart(days) }, { signal }),
    { debounceMs: 0 }
  )
  const { run } = request
  React.useEffect(() => run(range), [run, range])
  const summary = request.data
  const rows = summary?.data ?? []

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("title")} description={t("description")} />
      {specialist.verification_status !== "active" && (
        <Alert>
          <InfoIcon />
          <AlertDescription>{t("notPublic")}</AlertDescription>
        </Alert>
      )}
      <Tabs
        value={String(range)}
        onValueChange={(value) => setRange(Number(value) as StatRange)}
      >
        <TabsList aria-label={t("rangeLabel")}>
          {STAT_RANGES.map((days) => (
            <TabsTrigger key={days} value={String(days)} className="px-3">
              {t("range", { days })}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      {!summary && request.status === "error" ? (
        <LoadError
          message={generalErrorMessage(request.error, tFormErrors)}
          onRetry={request.restart}
        />
      ) : !summary?.period ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-56 w-full" />
        </div>
      ) : (
        // A new range keeps the last one on screen, dimmed, until it loads
        <div
          aria-busy={request.isPending}
          className={cn(
            "flex flex-col gap-4 transition-opacity",
            request.isPending && "opacity-60"
          )}
        >
          <StatTiles period={summary.period} />
          <div className="grid gap-4 lg:grid-cols-2">
            <DayColumns
              title={t("charts.views")}
              days={rows.map((row) => ({
                date: row.date ?? "",
                value: row.profile_views ?? 0,
              }))}
              valueText={(count) => t("charts.viewsValue", { count })}
            />
            <DayColumns
              title={t("charts.clicks")}
              days={rows.map((row) => ({
                date: row.date ?? "",
                value: row.whatsapp_clicks ?? 0,
              }))}
              valueText={(count) => t("charts.clicksValue", { count })}
            />
          </div>
          <DaysTable rows={rows} />
          <p className="text-xs text-pretty text-muted-foreground">
            {t("estimates")}
          </p>
        </div>
      )}
    </div>
  )
}

/** Every day's figures, newest first, folded away until asked for */
function DaysTable({ rows }: { rows: readonly AnalyticsDailyRow[] }) {
  const t = useTranslations("Stats.table")
  const format = useFormatter()

  return (
    <details className="group rounded-xl bg-card ring-1 ring-foreground/10">
      <summary className="cursor-pointer rounded-xl px-4 py-3 text-sm font-medium outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50">
        {t("show")}
      </summary>
      <div className="max-h-96 overflow-y-auto border-t">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="ps-4">{t("date")}</TableHead>
              <TableHead className="text-end">{t("views")}</TableHead>
              <TableHead className="text-end">{t("visitors")}</TableHead>
              <TableHead className="pe-4 text-end">{t("clicks")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="tabular-nums">
            {[...rows].reverse().map((row) => (
              <TableRow key={row.date}>
                <TableCell className="ps-4">
                  {format.dateTime(dayDate(row.date ?? ""), {
                    dateStyle: "medium",
                    timeZone: "UTC",
                  })}
                </TableCell>
                <TableCell className="text-end">
                  {format.number(row.profile_views ?? 0)}
                </TableCell>
                <TableCell className="text-end">
                  {format.number(row.unique_visitors ?? 0)}
                </TableCell>
                <TableCell className="pe-4 text-end">
                  {format.number(row.whatsapp_clicks ?? 0)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </details>
  )
}
