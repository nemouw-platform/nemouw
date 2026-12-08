"use client"

import { Input } from "@workspace/ui/components/input"
import {
  LoaderCircleIcon,
  LocateFixedIcon,
  MapPinIcon,
  SearchIcon,
  XIcon,
} from "lucide-react"
import { useTranslations } from "next-intl"
import * as React from "react"

import { useSearch } from "@/features/discovery/search/search-state"

/**
 * What and where: free text (a condition, a name, a specialty) and a place,
 * or "near me" from the browser's location (asked only on that click)
 */
export function SearchBar() {
  const t = useTranslations("Search.bar")
  const { filters, apply } = useSearch()
  const [q, setQ] = React.useState(filters.q)
  const [location, setLocation] = React.useState(filters.location)
  const [locating, setLocating] = React.useState(false)
  const [locateError, setLocateError] = React.useState<string | null>(null)

  // A new search from elsewhere (a link, back): show its words
  React.useEffect(() => setQ(filters.q), [filters.q])
  React.useEffect(() => setLocation(filters.location), [filters.location])

  function locate() {
    if (!navigator.geolocation) {
      setLocateError(t("locateUnavailable"))
      return
    }
    setLocating(true)
    setLocateError(null)
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false)
        apply({
          near: { lat: coords.latitude, lng: coords.longitude },
          location: "",
          sort: "distance",
        })
      },
      () => {
        setLocating(false)
        setLocateError(t("locateDenied"))
      },
      { timeout: 10_000, maximumAge: 600_000 }
    )
  }

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault()
        apply({ q: q.trim(), location: location.trim() })
      }}
      className="flex flex-col gap-2"
    >
      {/* Phones: a soft stacked card; wider screens: one bold pill */}
      <div className="flex flex-col gap-1 rounded-3xl bg-card p-1.5 text-card-foreground shadow-sm ring-1 ring-black/5 md:flex-row md:items-center md:gap-0 md:rounded-full md:p-2 md:shadow-lg">
        <label className="relative flex flex-1 items-center">
          <SearchIcon
            aria-hidden
            className="absolute start-4 size-5 text-muted-foreground"
          />
          <span className="sr-only">{t("query")}</span>
          <Input
            type="search"
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder={t("queryPlaceholder")}
            maxLength={100}
            className="h-11 rounded-full border-0 bg-transparent ps-12 text-base shadow-none focus-visible:ring-0 md:h-12 dark:bg-transparent"
          />
        </label>
        <div
          aria-hidden
          className="mx-4 h-px bg-border/60 md:mx-0 md:h-8 md:w-px md:bg-border"
        />
        <div className="relative flex flex-1 items-center">
          <MapPinIcon
            aria-hidden
            className="absolute start-4 size-5 text-muted-foreground"
          />
          {filters.near ? (
            // Searching around the visitor: say so, with a way back
            <span className="flex h-11 flex-1 items-center gap-2 ps-12 text-base font-medium md:h-12">
              {t("nearYou")}
              <button
                type="button"
                onClick={() => apply({ near: null, sort: "recommended" })}
                aria-label={t("clearNear")}
                className="flex size-7 items-center justify-center rounded-full hover:bg-muted"
              >
                <XIcon aria-hidden className="size-4" />
              </button>
            </span>
          ) : (
            <label className="flex flex-1">
              <span className="sr-only">{t("location")}</span>
              <Input
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder={t("locationPlaceholder")}
                maxLength={100}
                className="h-11 rounded-full border-0 bg-transparent ps-12 pe-12 text-base shadow-none focus-visible:ring-0 md:h-12 dark:bg-transparent"
              />
            </label>
          )}
          {!filters.near && (
            <button
              type="button"
              onClick={locate}
              disabled={locating}
              title={t("nearMe")}
              aria-label={t("nearMe")}
              className="absolute end-2 flex size-9 items-center justify-center rounded-full text-primary hover:bg-muted disabled:opacity-60 dark:text-brand-accent"
            >
              {locating ? (
                <LoaderCircleIcon aria-hidden className="size-5 animate-spin" />
              ) : (
                <LocateFixedIcon aria-hidden className="size-5" />
              )}
            </button>
          )}
        </div>
        <button
          type="submit"
          className="mt-1 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-7 text-base font-semibold text-primary-foreground transition-colors outline-none hover:bg-primary/90 focus-visible:ring-4 focus-visible:ring-ring/50 md:mt-0 md:h-12 md:font-bold"
        >
          <SearchIcon aria-hidden className="size-5" />
          {t("submit")}
        </button>
      </div>
      {/* The browser said no, or cannot tell where the visitor is */}
      <p
        role="status"
        className="min-h-5 px-4 text-sm text-brand-foreground/85"
      >
        {locateError}
      </p>
    </form>
  )
}
