"use client"

import type { ApiLocale, Gender, WeekDay } from "@workspace/api"
import { Checkbox } from "@workspace/ui/components/checkbox"
import { Input } from "@workspace/ui/components/input"
import { SearchIcon } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import * as React from "react"

import { ChoiceChips } from "@/features/discovery/search/filters/choice-chips"
import {
  NO_FILTERS,
  type SearchFilters,
} from "@/features/discovery/search/search-params"
import { includesFolded } from "@workspace/ui/lib/search"

/** Names for the ids filters pick from, in the page's language */
export interface FilterOptions {
  conditions: { id: string; label: string }[]
  specialties: { id: string; label: string }[]
}

type FiltersTranslator = ReturnType<typeof useTranslations<"Search.filters">>

interface ControlProps {
  draft: SearchFilters
  onChange: (change: Partial<SearchFilters>) => void
  options: FilterOptions
}

/** One filter: the control that edits it, and how its pill sums it up */
export interface FilterDef {
  id: string
  /** The filters it sets, all cleared together */
  keys: readonly (keyof SearchFilters)[]
  Control: (props: ControlProps) => React.ReactNode
  /** What the pill says while it narrows the search; null while it does not */
  summary: (
    filters: SearchFilters,
    context: { t: FiltersTranslator; locale: string; options: FilterOptions }
  ) => string | null
}

const WEEK: readonly WeekDay[] = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
]
const LANGUAGES: readonly ApiLocale[] = ["ar", "en", "fr"]
const PRICES = [25, 50, 75, 100] as const
const YEARS = [1, 3, 5, 10] as const

/** "Mon", in the page's language (1 January 2024 was a Monday) */
const shortDay = (day: WeekDay, locale: string) =>
  new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" }).format(
    Date.UTC(2024, 0, 1 + WEEK.indexOf(day))
  )
const languageName = (code: string, locale: string) =>
  new Intl.DisplayNames([locale], { type: "language" }).of(code) ?? code
const money = (amount: number, locale: string) =>
  new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount)
/** "Stuttering", or "Stuttering +2" */
const firstAndMore = (labels: string[], t: FiltersTranslator) =>
  labels.length > 1
    ? t("andMore", { first: labels[0] ?? "", count: labels.length - 1 })
    : (labels[0] ?? null)

/** The filter pills, in order, and the sections of "All filters" */
export const FILTER_DEFS: readonly FilterDef[] = [
  {
    id: "conditions",
    keys: ["conditions"],
    Control: ConditionsControl,
    summary: (f, { t, options }) =>
      firstAndMore(
        f.conditions.map(
          (id) => options.conditions.find((c) => c.id === id)?.label ?? ""
        ),
        t
      ),
  },
  {
    id: "specialty",
    keys: ["specialty"],
    Control: function SpecialtyControl({ draft, onChange, options }) {
      const t = useTranslations("Search.filters")
      return (
        <ChoiceChips
          label={t("specialty")}
          choices={options.specialties.map((s) => ({
            value: s.id,
            label: s.label,
          }))}
          value={draft.specialty ? [draft.specialty] : []}
          onChange={([id]) => onChange({ specialty: id ?? null })}
        />
      )
    },
    summary: (f, { options }) =>
      options.specialties.find((s) => s.id === f.specialty)?.label ?? null,
  },
  {
    id: "availability",
    keys: ["days", "from", "to"],
    Control: AvailabilityControl,
    summary: (f, { locale }) => {
      const days = f.days.map((d) => shortDay(d, locale)).join(", ")
      const hours = f.from || f.to ? `${f.from ?? ""}–${f.to ?? ""}` : ""
      return [days, hours].filter(Boolean).join(" · ") || null
    },
  },
  {
    id: "age",
    keys: ["age"],
    Control: function AgeControl({ draft, onChange }) {
      const t = useTranslations("Search.filters")
      return (
        <label className="flex flex-col gap-2">
          <span className="text-sm text-muted-foreground">{t("ageHint")}</span>
          <Input
            type="number"
            inputMode="numeric"
            min={0}
            max={100}
            placeholder={t("agePlaceholder")}
            className="h-10 bg-card"
            value={draft.age ?? ""}
            onChange={(event) => {
              const age = event.target.valueAsNumber
              onChange({
                age:
                  Number.isInteger(age) && age >= 0 && age <= 100 ? age : null,
              })
            }}
          />
        </label>
      )
    },
    summary: (f, { t }) =>
      f.age === null ? null : t("agePill", { age: f.age }),
  },
  {
    id: "price",
    keys: ["maxPrice"],
    Control: function PriceControl({ draft, onChange }) {
      const t = useTranslations("Search.filters")
      const locale = useLocale()
      return (
        <ChoiceChips
          label={t("price")}
          choices={PRICES.map((price) => ({
            value: String(price),
            label: t("upTo", { price: money(price, locale) }),
          }))}
          value={draft.maxPrice === null ? [] : [String(draft.maxPrice)]}
          onChange={([price]) =>
            onChange({ maxPrice: price ? Number(price) : null })
          }
        />
      )
    },
    summary: (f, { t, locale }) =>
      f.maxPrice === null
        ? null
        : t("upTo", { price: money(f.maxPrice, locale) }),
  },
  {
    id: "language",
    keys: ["languages"],
    Control: function LanguageControl({ draft, onChange }) {
      const t = useTranslations("Search.filters")
      const locale = useLocale()
      return (
        <ChoiceChips
          multiple
          label={t("language")}
          choices={LANGUAGES.map((code) => ({
            value: code,
            label: languageName(code, locale),
          }))}
          value={draft.languages}
          onChange={(languages) => onChange({ languages })}
        />
      )
    },
    summary: (f, { t, locale }) =>
      firstAndMore(
        f.languages.map((code) => languageName(code, locale)),
        t
      ),
  },
  {
    id: "gender",
    keys: ["gender"],
    Control: function GenderControl({ draft, onChange }) {
      const t = useTranslations("Search.filters")
      return (
        <ChoiceChips<Gender>
          label={t("gender")}
          choices={[
            { value: "female", label: t("female") },
            { value: "male", label: t("male") },
          ]}
          value={draft.gender ? [draft.gender] : []}
          onChange={([gender]) => onChange({ gender: gender ?? null })}
        />
      )
    },
    summary: (f, { t }) => (f.gender ? t(f.gender) : null),
  },
  {
    id: "experience",
    keys: ["minYears"],
    Control: function ExperienceControl({ draft, onChange }) {
      const t = useTranslations("Search.filters")
      return (
        <ChoiceChips
          label={t("experience")}
          choices={YEARS.map((years) => ({
            value: String(years),
            label: t("atLeastYears", { count: years }),
          }))}
          value={draft.minYears === null ? [] : [String(draft.minYears)]}
          onChange={([years]) =>
            onChange({ minYears: years ? Number(years) : null })
          }
        />
      )
    },
    summary: (f, { t }) =>
      f.minYears === null ? null : t("atLeastYears", { count: f.minYears }),
  },
]

/** The filters a definition sets, back to "any" */
export function clearedBy(def: FilterDef): Partial<SearchFilters> {
  return Object.fromEntries(def.keys.map((key) => [key, NO_FILTERS[key]]))
}

/** Its own values from `draft`, to apply just this filter */
export function pickedBy(
  def: FilterDef,
  draft: SearchFilters
): Partial<SearchFilters> {
  return Object.fromEntries(def.keys.map((key) => [key, draft[key]]))
}

/** Conditions: a searchable list of checkboxes */
function ConditionsControl({ draft, onChange, options }: ControlProps) {
  const t = useTranslations("Search.filters")
  const [query, setQuery] = React.useState("")
  const shown = options.conditions.filter((c) => includesFolded(c.label, query))
  const toggle = (id: string, checked: boolean) =>
    onChange({
      conditions: checked
        ? [...draft.conditions, id].slice(0, 10)
        : draft.conditions.filter((c) => c !== id),
    })

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <SearchIcon
          aria-hidden
          className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("conditionsSearch")}
          aria-label={t("conditionsSearch")}
          className="h-10 bg-card ps-9"
        />
      </div>
      <ul className="-mx-1 flex max-h-64 flex-col overflow-y-auto">
        {shown.map((condition) => (
          <li key={condition.id}>
            <label className="flex cursor-pointer items-center gap-3 rounded-lg px-1 py-2 hover:bg-muted">
              <Checkbox
                checked={draft.conditions.includes(condition.id)}
                onCheckedChange={(checked) =>
                  toggle(condition.id, checked === true)
                }
              />
              <span className="text-sm">{condition.label}</span>
            </label>
          </li>
        ))}
        {shown.length === 0 && (
          <li className="px-1 py-2 text-sm text-muted-foreground">
            {t("conditionsNone")}
          </li>
        )}
      </ul>
    </div>
  )
}

/** Availability: the days, then an optional time window */
function AvailabilityControl({ draft, onChange }: ControlProps) {
  const t = useTranslations("Search.filters")
  const locale = useLocale()
  const time = (key: "from" | "to", label: string) => (
    <label className="flex flex-1 flex-col gap-1.5">
      <span className="text-sm text-muted-foreground">{label}</span>
      <Input
        type="time"
        className="h-10 bg-card"
        value={draft[key] ?? ""}
        onChange={(event) => onChange({ [key]: event.target.value || null })}
      />
    </label>
  )

  return (
    <div className="flex flex-col gap-4">
      <ChoiceChips
        multiple
        label={t("days")}
        choices={WEEK.map((day) => ({
          value: day,
          label: shortDay(day, locale),
        }))}
        value={draft.days}
        onChange={(days) => onChange({ days })}
      />
      <div className="flex gap-3">
        {time("from", t("from"))}
        {time("to", t("to"))}
      </div>
    </div>
  )
}
