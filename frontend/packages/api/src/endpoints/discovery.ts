import type { ApiClient } from "../client"
import type {
  AnalyticsEventRequest,
  ApiLocale,
  SpecialistPublicProfile,
  SpecialistSearchPage,
  WeekDay,
} from "../types"
import type { CallOptions } from "./types"

/** The operators `filter[field][op]=value` takes */
export type FilterOperator = "eq" | "gt" | "gte" | "lt" | "lte" | "contains"

/**
 * A field filter: any of these values (`filter[gender]=female`), or bounds
 * (`filter[session_price_min][lte]=50`). Fields: GET /specialists/search/fields.
 */
export type FieldFilter =
  string[] | Partial<Record<FilterOperator, string | number>>

/** GET /specialists, the public search. Every filter narrows (AND). */
export interface SpecialistSearchParams {
  /** Free text: name, headline, bio, specialty, condition or place */
  search?: string
  /** Any of these conditions */
  condition_ids?: string[]
  /** City or place words */
  location?: string
  /** Near a point, within radius_km (25 by default) */
  near?: { lat: number; lng: number; radius_km?: number }
  /** Treats a patient of this age */
  patient_age?: number
  /** Works on any of these days, within available_from/to if given */
  available_days?: WeekDay[]
  /** "HH:mm" */
  available_from?: string
  available_to?: string
  filter?: Record<string, FieldFilter>
  /** Keys, "-" first for descending ("-years_of_experience"); max 3 */
  sort?: string[]
  /** For title, headline and bio */
  locale?: ApiLocale
  /** From 1 */
  page?: number
  /** Up to 50 */
  page_size?: number
}

/** The query string for a search, without the leading "?" */
export function searchQuery(params: SpecialistSearchParams): string {
  const query = new URLSearchParams()
  const set = (key: string, value: string | number | undefined) => {
    if (value !== undefined && value !== "") query.set(key, String(value))
  }
  const list = (key: string, values: readonly string[] | undefined) => {
    if (values?.length) query.set(key, values.join(","))
  }

  set("search", params.search?.trim())
  list("condition_ids", params.condition_ids)
  set("location", params.location?.trim())
  if (params.near) {
    set("lat", params.near.lat)
    set("lng", params.near.lng)
    set("radius_km", params.near.radius_km)
  }
  set("patient_age", params.patient_age)
  list("available_days", params.available_days)
  set("available_from", params.available_from)
  set("available_to", params.available_to)
  for (const [field, filter] of Object.entries(params.filter ?? {})) {
    if (Array.isArray(filter)) {
      list(`filter[${field}]`, filter)
    } else {
      for (const [operator, value] of Object.entries(filter)) {
        set(`filter[${field}][${operator}]`, value)
      }
    }
  }
  list("sort", params.sort)
  set("locale", params.locale)
  set("page", params.page)
  set("page_size", params.page_size)
  return query.toString()
}

/** What patients see: verified specialists only (public, no session needed) */
export function createDiscoveryApi(client: ApiClient) {
  return {
    /**
     * Verified specialists matching every filter, a page at a time; each
     * with the one location that matched (else the primary). 422 on a bad
     * filter.
     */
    search: (params: SpecialistSearchParams, options?: CallOptions) =>
      client.get<SpecialistSearchPage>(
        `/specialists?${searchQuery(params)}`,
        options
      ),

    /**
     * A public profile; its title, headline and bio in `locale` when written,
     * else in another language (`locale` in the answer says which). 404 for
     * an unknown username or a specialist who is not discoverable.
     */
    profile: (username: string, locale: ApiLocale, options?: CallOptions) =>
      client.get<SpecialistPublicProfile>(
        `/specialists/${encodeURIComponent(username)}?locale=${locale}`,
        options
      ),

    /**
     * Counts a profile view or WhatsApp click (public, 202). The backend
     * counts one per visitor, kind and day; without `visitor_id` every event
     * counts and none is a unique visitor. 404 when not discoverable.
     */
    recordEvent: (
      username: string,
      event: AnalyticsEventRequest,
      options?: CallOptions
    ) =>
      client.post<void>(
        `/specialists/${encodeURIComponent(username)}/events`,
        event,
        options
      ),
  }
}

export type DiscoveryApi = ReturnType<typeof createDiscoveryApi>
