"use client"

import { cn } from "@workspace/ui/lib/utils"
import { useTranslations } from "next-intl"
import * as React from "react"

import { LeafMark } from "@/components/public/leaf-mark"
import { Link } from "@/i18n/navigation"

import type { PlaceKey } from "./lebanon"
import { isNear, type DotLevel, type DotMap } from "./map-geometry"
import { useMapTour } from "./use-map-tour"

const DOT_TONES: Record<DotLevel, string> = {
  0: "fill-highlight/25 dark:fill-highlight/30",
  1: "fill-highlight/55",
  2: "fill-highlight",
}

/** Where on the map a grid position falls, as a share of its size */
function percent(position: number, of: number) {
  return `${((position + 0.5) / of) * 100}%`
}

/**
 * Lebanon in dots, darker around each place (and where more specialists
 * work, once the figures are known), with the logo's mark on each place.
 * Pointing at a place (or the tour, on its own) lights up its dots and names
 * it, with how many specialists work there when known; choosing it opens the
 * search there. The map keeps its geography in every language.
 */
export function LebanonMap({
  map,
  total,
}: {
  map: DotMap<PlaceKey>
  /** The figure for the whole country; left out, the map invites a choice */
  total?: number
}) {
  const t = useTranslations("Home.lebanon")
  const container = React.useRef<HTMLDivElement>(null)
  const keys = React.useMemo(
    () => map.places.map((place) => place.key),
    [map.places]
  )
  const { active, choose } = useMapTour(keys, container)
  const activePlace = map.places.find((place) => place.key === active)

  return (
    <div ref={container} dir="ltr" className="relative mx-auto w-full max-w-md">
      <svg
        viewBox={`-0.5 -0.5 ${map.columns} ${map.rows}`}
        aria-hidden
        className="block h-auto w-full"
      >
        {map.dots.map((dot) => {
          const lit = activePlace && isNear(dot, activePlace)
          return (
            <circle
              key={`${dot.x}-${dot.y}`}
              cx={dot.x}
              cy={dot.y}
              r={0.34}
              className={cn(
                "transition-[fill,opacity] duration-500 motion-reduce:transition-none",
                lit ? "fill-primary" : DOT_TONES[dot.level],
                activePlace && !lit && "opacity-70"
              )}
            />
          )
        })}
      </svg>

      <p
        dir="auto"
        className="mx-auto mt-4 flex w-fit items-center gap-2 rounded-full bg-card/85 px-4 py-2 text-sm font-semibold text-card-foreground shadow-sm backdrop-blur-sm sm:absolute sm:end-0 sm:bottom-[6%] sm:mt-0"
      >
        <span aria-hidden className="size-2.5 rounded-full bg-primary" />
        {total === undefined ? t("choose") : t("total", { count: total })}
      </p>

      <ul aria-label={t("label")}>
        {map.places.map((place) => {
          const shown = place.key === active
          const name = t(`places.${place.key}`)
          const label =
            place.specialists === undefined
              ? t("searchIn", { place: name })
              : t("place", { place: name, count: place.specialists })
          const side = place.x / map.columns
          return (
            <li
              key={place.key}
              className={cn("absolute", shown && "z-10")}
              style={{
                left: percent(place.x, map.columns),
                top: percent(place.y, map.rows),
              }}
            >
              <Link
                href={{
                  pathname: "/specialists",
                  query: { location: place.query },
                }}
                onMouseEnter={() => choose(place.key)}
                onMouseLeave={() => choose(null)}
                onFocus={() => choose(place.key)}
                onBlur={() => choose(null)}
                className="absolute bottom-0 left-0 block -translate-x-1/2 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
              >
                <LeafMark
                  className={cn(
                    "h-7 w-auto origin-bottom text-brand drop-shadow-[0_2px_2px_rgb(0_0_0/0.2)] transition-transform duration-300 dark:text-highlight",
                    shown && "scale-125"
                  )}
                />
                <span className="sr-only">{label}</span>
              </Link>
              <span
                aria-hidden
                dir="auto"
                className={cn(
                  "pointer-events-none absolute bottom-9 w-max rounded-full bg-foreground px-3 py-1.5 text-sm font-semibold text-background shadow-lg transition duration-300",
                  side < 0.3
                    ? "left-0 -translate-x-4"
                    : side > 0.7
                      ? "right-0 translate-x-4"
                      : "left-0 -translate-x-1/2",
                  shown
                    ? "translate-y-0 opacity-100"
                    : "translate-y-1 opacity-0"
                )}
              >
                {label}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
