"use client"

import type { AnalyticsPeriod } from "@workspace/api"
import { cn } from "@workspace/ui/lib/utils"
import { useFormatter, useTranslations } from "next-intl"

/**
 * The figures for a span of days, as a row of tiles: profile views, unique
 * visitors, WhatsApp clicks and the share of views that led to a click.
 * With `recent`, each tile also gives that shorter span's figure.
 */
export function StatTiles({
  period,
  recent,
  className,
}: {
  period: AnalyticsPeriod
  /** e.g. the last 7 days, under the last 30 */
  recent?: AnalyticsPeriod
  className?: string
}) {
  const t = useTranslations("Stats.figures")
  const format = useFormatter()
  // 1,284 in full; 12.9K once it no longer fits a tile comfortably
  const count = (value: number) =>
    format.number(value, { notation: value >= 10_000 ? "compact" : "standard" })
  // No views: no rate to give
  const percent = (rate: number | null) =>
    rate === null
      ? "–"
      : format.number(rate, { style: "percent", maximumFractionDigits: 1 })
  const figures = (p: AnalyticsPeriod) => ({
    views: count(p.profile_views),
    visitors: count(p.unique_visitors),
    clicks: count(p.whatsapp_clicks),
    rate: percent(p.whatsapp_click_rate),
  })
  const main = figures(period)
  const shorter = recent && figures(recent)
  const tiles = (["views", "visitors", "clicks", "rate"] as const).map(
    (key) => ({
      key,
      value: main[key],
      note: shorter
        ? t("recent", { value: shorter[key] })
        : key === "rate" && period.whatsapp_click_rate === null
          ? t("rate.none")
          : t(`${key}.hint`),
    })
  )

  return (
    <dl className={cn("grid grid-cols-2 gap-3 lg:grid-cols-4", className)}>
      {tiles.map((tile) => (
        <div
          key={tile.key}
          className="flex flex-col gap-1 rounded-xl bg-card p-4 ring-1 ring-foreground/10"
        >
          <dt className="text-sm text-muted-foreground">
            {t(`${tile.key}.label`)}
          </dt>
          <dd className="text-2xl font-semibold tracking-tight">
            {tile.value}
          </dd>
          <dd className="text-xs text-pretty text-muted-foreground">
            {tile.note}
          </dd>
        </div>
      ))}
    </dl>
  )
}
