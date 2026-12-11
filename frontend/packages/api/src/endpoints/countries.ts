import type { ApiClient } from "../client"
import type { Country, CountryWriteRequest } from "../types"
import type { CallOptions } from "./types"

/** Countries (public). Names are stored in English: name them by `iso_code`. */
export function createCountriesApi(client: ApiClient) {
  return {
    /** Only the countries in service, unless `activeOnly` is false */
    list: (activeOnly = true, options?: CallOptions) =>
      client.get<Country[]>(
        activeOnly ? "/countries?is_active=true" : "/countries",
        options
      ),

    /** Admins. 409 ISO_CODE_TAKEN */
    create: (body: CountryWriteRequest, options?: CallOptions) =>
      client.post<Country>("/countries", body, options),

    /** Admins */
    update: (id: string, body: CountryWriteRequest, options?: CallOptions) =>
      client.patch<Country>(`/countries/${id}`, body, options),

    /** Admins. 409 COUNTRY_IN_USE while accounts or syndicates use it */
    remove: (id: string, options?: CallOptions) =>
      client.delete<void>(`/countries/${id}`, options),
  }
}

export type CountriesApi = ReturnType<typeof createCountriesApi>
