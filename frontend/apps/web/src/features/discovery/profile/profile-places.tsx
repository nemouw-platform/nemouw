import type {
  Country,
  SpecialistAvailability,
  SpecialistLocation,
} from "@workspace/api"
import { cn } from "@workspace/ui/lib/utils"
import { ExternalLinkIcon, MapPinIcon, PhoneIcon } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"

import { Block, Display, Pill } from "@/components/public/blocks"
import { formatPhone } from "@/components/form/phone-input/phone"
import {
  formatClock,
  mapsLink,
  telLink,
} from "@/features/discovery/profile/profile"
import {
  byDay,
  toWindows,
  WEEK_DAYS,
  weekdayName,
} from "@/features/specialists/hours/hours"
import { regionName } from "@/lib/region-names"

/** Where they work and when: one card per place, with its weekly hours */
export function ProfilePlaces({
  locations,
  availabilities,
  countries,
}: {
  locations: SpecialistLocation[]
  availabilities: SpecialistAvailability[]
  countries: Country[]
}) {
  const t = useTranslations("PublicProfile.places")
  const locale = useLocale()
  // Hours not tied to a place (e.g. online sessions) get their own card
  const elsewhere = toWindows(availabilities, null)
  if (locations.length === 0 && elsewhere.length === 0) return null

  const countryName = (id: string | undefined) => {
    const country = countries.find((c) => c.id === id)
    return country?.iso_code
      ? (regionName(country.iso_code, locale) ?? country.name)
      : country?.name
  }
  // One place spreads across the block: its details beside its hours
  const alone = locations.length + (elsewhere.length > 0 ? 1 : 0) === 1
  // The main place first
  const ordered = [...locations].sort(
    (a, b) => Number(Boolean(b.is_primary)) - Number(Boolean(a.is_primary))
  )

  return (
    <Block tone="card" className="flex flex-col gap-6">
      <Display>{t("title")}</Display>
      <div className={cn("grid gap-4", !alone && "md:grid-cols-2")}>
        {ordered.map((location) => {
          const country = countryName(location.country_id)
          return (
            <div
              key={location.id}
              className={cn(
                "grid gap-5 rounded-[1.5rem] bg-secondary/60 p-5 sm:p-6",
                alone && "md:grid-cols-2 md:gap-10"
              )}
            >
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xl font-bold">
                      {location.label || location.city}
                    </p>
                    {location.is_primary && locations.length > 1 && (
                      <Pill className="bg-brand px-2.5 py-0.5 text-xs text-brand-foreground">
                        {t("main")}
                      </Pill>
                    )}
                  </div>
                  <p dir="auto" className="flex gap-2 text-muted-foreground">
                    <MapPinIcon
                      aria-hidden
                      className="mt-0.5 size-4 shrink-0"
                    />
                    {[
                      location.address_line1,
                      location.address_line2,
                      location.city,
                      country,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                </div>
                <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
                  <a
                    href={mapsLink(location, country)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-brand underline-offset-4 hover:underline dark:text-brand-accent"
                  >
                    <ExternalLinkIcon aria-hidden className="size-4" />
                    {t("directions")}
                  </a>
                  {location.phone && (
                    <a
                      href={telLink(location.phone)}
                      dir="ltr"
                      className="inline-flex items-center gap-1.5 text-brand underline-offset-4 hover:underline dark:text-brand-accent"
                    >
                      <PhoneIcon aria-hidden className="size-4" />
                      {formatPhone(location.phone)}
                    </a>
                  )}
                </div>
              </div>
              <Hours
                windows={toWindows(availabilities, location.id ?? null)}
                locale={locale}
                closedLabel={t("closed")}
                label={t("hours")}
              />
            </div>
          )
        })}
        {elsewhere.length > 0 && (
          <div className="flex flex-col gap-5 rounded-[1.5rem] bg-secondary/60 p-5 sm:p-6">
            <p className="text-xl font-bold">{t("elsewhere")}</p>
            <Hours
              windows={elsewhere}
              locale={locale}
              closedLabel={t("closed")}
              label={t("hours")}
            />
          </div>
        )}
      </div>
    </Block>
  )
}

/** A week of opening hours, Monday first; days without any say "Closed" */
function Hours({
  windows,
  locale,
  closedLabel,
  label,
}: {
  windows: ReturnType<typeof toWindows>
  locale: string
  closedLabel: string
  label: string
}) {
  if (windows.length === 0) return null
  const days = byDay(windows)

  return (
    <table className="w-full text-sm">
      <caption className="sr-only">{label}</caption>
      <tbody>
        {WEEK_DAYS.map((day) => {
          const open = days[day]
          return (
            <tr
              key={day}
              className="border-b border-foreground/10 last:border-0"
            >
              <th
                scope="row"
                className="py-2 pe-4 text-start align-top font-medium capitalize"
              >
                {weekdayName(day, locale)}
              </th>
              <td
                className={cn(
                  "py-2 text-end tabular-nums",
                  open.length === 0 && "text-muted-foreground"
                )}
              >
                {open.length === 0
                  ? closedLabel
                  : open.map((w) => (
                      <span key={w.key} className="block whitespace-nowrap">
                        {formatClock(w.start, locale)}–
                        {formatClock(w.end, locale)}
                      </span>
                    ))}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
