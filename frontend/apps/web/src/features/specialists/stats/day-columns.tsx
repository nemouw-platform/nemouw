"use client"

import { cn } from "@workspace/ui/lib/utils"
import { useFormatter } from "next-intl"
import * as React from "react"

import { dayDate, scaleTop } from "./ranges"

export interface DayValue {
  /** YYYY-MM-DD */
  date: string
  value: number
}

/**
 * One figure per day as columns on a shared baseline, oldest first. Hover
 * or arrow keys (once focused) show a day's value; the same values are in
 * the statistics table for anyone who can't use either.
 */
export function DayColumns({
  title,
  days,
  valueText,
}: {
  title: string
  days: readonly DayValue[]
  /** A day's value in words, e.g. "12 views" */
  valueText: (value: number) => string
}) {
  const format = useFormatter()
  const [active, setActive] = React.useState<number | null>(null)
  const top = scaleTop(Math.max(0, ...days.map((day) => day.value)))
  const shortDate = (day: string) =>
    format.dateTime(dayDate(day), {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    })
  const longDate = (day: string) =>
    format.dateTime(dayDate(day), { dateStyle: "full", timeZone: "UTC" })
  const shown = active === null ? undefined : days[active]
  const total = days.reduce((sum, day) => sum + day.value, 0)

  // The day under the pointer: the nearest column, so no one has to aim
  // at a thin bar
  const pointAt = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const index = Math.floor(
      ((event.clientX - box.left) / box.width) * days.length
    )
    setActive(Math.min(days.length - 1, Math.max(0, index)))
  }
  const step = (event: React.KeyboardEvent) => {
    const move = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    const edge = { Home: 0, End: days.length - 1 }[event.key]
    if (move === undefined && edge === undefined) return
    event.preventDefault()
    setActive((current) =>
      edge !== undefined
        ? edge
        : Math.min(
            days.length - 1,
            Math.max(0, (current ?? days.length - 1) + move!)
          )
    )
  }

  return (
    <figure className="flex flex-col gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span className="font-medium">{title}</span>
        <span className="text-sm text-muted-foreground">
          {valueText(total)}
        </span>
      </figcaption>
      {/* Time runs left to right in every language */}
      <div dir="ltr" className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-2">
        {/* The scale, level with the plot's top line and baseline */}
        <div className="flex h-40 flex-col justify-between text-end text-xs text-muted-foreground tabular-nums">
          <span className="-translate-y-1/2">{format.number(top)}</span>
          <span className="translate-y-1/2">0</span>
        </div>
        <div className="relative">
          <div
            tabIndex={0}
            role="group"
            aria-label={title}
            onPointerMove={pointAt}
            onPointerLeave={() => setActive(null)}
            onFocus={() => setActive(days.length - 1)}
            onBlur={() => setActive(null)}
            onKeyDown={step}
            className="flex h-40 items-end gap-0.5 rounded-sm border-t border-b border-border outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {days.map((day, index) => (
              <div
                key={day.date}
                className={cn(
                  "flex h-full min-w-0 flex-1 items-end justify-center rounded-t-sm",
                  index === active && "bg-muted"
                )}
              >
                {day.value > 0 && (
                  <div
                    className={cn(
                      "w-full max-w-6 rounded-t-[4px] bg-primary transition-opacity",
                      active !== null && index !== active && "opacity-60"
                    )}
                    style={{ height: `${(day.value / top) * 100}%` }}
                  />
                )}
              </div>
            ))}
          </div>
          {shown && active !== null && (
            <div
              role="status"
              className={cn(
                "pointer-events-none absolute -top-2 z-10 flex -translate-y-full flex-col rounded-md bg-popover px-2.5 py-1.5 text-xs whitespace-nowrap text-popover-foreground shadow-md ring-1 ring-foreground/10",
                // Kept inside the chart near its edges
                active < days.length * 0.2
                  ? "translate-x-0"
                  : active > days.length * 0.8
                    ? "-translate-x-full"
                    : "-translate-x-1/2"
              )}
              style={{ left: `${((active + 0.5) / days.length) * 100}%` }}
            >
              <span className="text-sm font-semibold">
                {valueText(shown.value)}
              </span>
              <span className="text-muted-foreground">
                {longDate(shown.date)}
              </span>
            </div>
          )}
        </div>
        <div className="col-start-2 mt-1.5 flex justify-between text-xs text-muted-foreground">
          {days.length > 0 && <span>{shortDate(days[0]!.date)}</span>}
          {days.length > 1 && (
            <span>{shortDate(days[days.length - 1]!.date)}</span>
          )}
        </div>
      </div>
    </figure>
  )
}
