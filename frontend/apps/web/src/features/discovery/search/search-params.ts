import type {
  ApiLocale,
  Gender,
  SpecialistSearchParams,
  WeekDay,
} from "@workspace/api"

/** Results per page */
export const PAGE_SIZE = 12

const WEEK_DAYS: readonly WeekDay[] = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
]
const LANGUAGES: readonly ApiLocale[] = ["ar", "en", "fr"]
const GENDERS: readonly Gender[] = ["female", "male"]
export const SORTS = ["recommended", "distance", "experience", "price"] as const
export type SortKey = (typeof SORTS)[number]

/** Everything a search can narrow by, as the search page's URL holds it */
export interface SearchFilters {
  /** Free text */
  q: string
  /** City or place words */
  location: string
  /** "Near me", from the browser's location */
  near: { lat: number; lng: number } | null
  conditions: string[]
  specialty: string | null
  days: WeekDay[]
  /** "HH:mm" */
  from: string | null
  to: string | null
  /** The patient's age */
  age: number | null
  languages: ApiLocale[]
  gender: Gender | null
  /** The most a first session may cost (the specialist's lowest price) */
  maxPrice: number | null
  minYears: number | null
  sort: SortKey
  page: number
}

export const NO_FILTERS: SearchFilters = {
  q: "",
  location: "",
  near: null,
  conditions: [],
  specialty: null,
  days: [],
  from: null,
  to: null,
  age: null,
  languages: [],
  gender: null,
  maxPrice: null,
  minYears: null,
  sort: "recommended",
  page: 1,
}

type RawParams = Record<string, string | string[] | undefined>

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const CLOCK = /^([01]\d|2[0-3]):[0-5]\d$/

/**
 * The filters in a search URL. Anything that does not make sense (a typo, an
 * old link) is dropped, so the backend never gets a bad filter.
 */
export function readFilters(params: RawParams): SearchFilters {
  const one = (key: string) => {
    const value = params[key]
    return (Array.isArray(value) ? value[0] : value)?.trim() ?? ""
  }
  const many = (key: string) => one(key).split(",").filter(Boolean)
  const pick = <T extends string>(
    values: readonly string[],
    allowed: readonly T[]
  ) => [...new Set(values)].filter((v): v is T => allowed.includes(v as T))
  const whole = (key: string, max: number) => {
    const value = Number(one(key))
    return one(key) !== "" &&
      Number.isInteger(value) &&
      value >= 0 &&
      value <= max
      ? value
      : null
  }

  const [lat, lng] = one("near").split(",").map(Number)
  const near =
    lat !== undefined &&
    lng !== undefined &&
    Math.abs(lat) <= 90 &&
    Math.abs(lng) <= 180 &&
    one("near") !== ""
      ? { lat, lng }
      : null
  const from = CLOCK.test(one("from")) ? one("from") : null
  const to = CLOCK.test(one("to")) ? one("to") : null
  const sort = pick([one("sort")], SORTS)[0] ?? "recommended"
  const gender = pick([one("gender")], GENDERS)[0] ?? null

  return {
    q: one("q").slice(0, 100),
    location: one("location").slice(0, 100),
    near,
    // The backend takes at most 10 values per filter
    conditions: [...new Set(many("condition"))]
      .filter((id) => UUID.test(id))
      .slice(0, 10),
    specialty: UUID.test(one("specialty")) ? one("specialty") : null,
    days: pick(many("days"), WEEK_DAYS),
    // An end before the start finds nothing: keep only the start then
    from,
    to: to && (!from || to > from) ? to : null,
    age: whole("age", 100),
    languages: pick(many("lang"), LANGUAGES),
    gender,
    maxPrice: whole("maxPrice", 100_000),
    minYears: whole("minYears", 100),
    // Distance needs a point to measure from
    sort: sort === "distance" && !near ? "recommended" : sort,
    page: Math.max(1, whole("page", 10_000) ?? 1),
  }
}

/** The search page's query for these filters; defaults are left out */
export function filtersToQuery(filters: SearchFilters): Record<string, string> {
  const query: Record<string, string> = {}
  const set = (key: string, value: string | number | null | undefined) => {
    if (value !== null && value !== undefined && value !== "") {
      query[key] = String(value)
    }
  }
  set("q", filters.q)
  set("location", filters.location)
  set(
    "near",
    filters.near && `${round(filters.near.lat)},${round(filters.near.lng)}`
  )
  set("condition", filters.conditions.join(","))
  set("specialty", filters.specialty)
  set("days", filters.days.join(","))
  set("from", filters.from)
  set("to", filters.to)
  set("age", filters.age)
  set("lang", filters.languages.join(","))
  set("gender", filters.gender)
  set("maxPrice", filters.maxPrice)
  set("minYears", filters.minYears)
  if (filters.sort !== "recommended") set("sort", filters.sort)
  if (filters.page > 1) set("page", filters.page)
  return query
}

/** New filters from a change; any change starts again from page 1 */
export function changeFilters(
  filters: SearchFilters,
  change: Partial<SearchFilters>
): SearchFilters {
  return { ...filters, page: 1, ...change }
}

/** How many filters narrow the search (for "All filters (3)"), text aside */
export function activeFilterCount(filters: SearchFilters): number {
  return [
    filters.conditions.length > 0,
    filters.specialty,
    filters.days.length > 0 || filters.from || filters.to,
    filters.age !== null,
    filters.languages.length > 0,
    filters.gender,
    filters.maxPrice !== null,
    filters.minYears !== null,
  ].filter(Boolean).length
}

const SORT_KEYS: Record<SortKey, string[]> = {
  recommended: ["recommended"],
  distance: ["distance"],
  experience: ["-years_of_experience", "recommended"],
  price: ["session_price_min", "recommended"],
}

/** The backend search for these filters, a page at a time */
export function filtersToApi(
  filters: SearchFilters,
  locale: ApiLocale
): SpecialistSearchParams {
  return {
    search: filters.q || undefined,
    location: filters.location || undefined,
    near: filters.near ?? undefined,
    condition_ids: filters.conditions,
    patient_age: filters.age ?? undefined,
    available_days: filters.days,
    available_from: filters.from ?? undefined,
    available_to: filters.to ?? undefined,
    filter: {
      ...(filters.specialty && { specialty_id: [filters.specialty] }),
      ...(filters.languages.length > 0 && {
        primary_language: filters.languages,
      }),
      ...(filters.gender && { gender: [filters.gender] }),
      // Their cheapest session fits the budget
      ...(filters.maxPrice !== null && {
        session_price_min: { lte: filters.maxPrice },
      }),
      ...(filters.minYears !== null && {
        years_of_experience: { gte: filters.minYears },
      }),
    },
    sort: SORT_KEYS[filters.sort],
    locale,
    page: filters.page,
    page_size: PAGE_SIZE,
  }
}

/** Three decimals (about 100 m): enough for "near me", and kinder to privacy */
function round(value: number): number {
  return Math.round(value * 1000) / 1000
}
