import {
  createApiClient,
  createConditionsApi,
  createCountriesApi,
  createDiscoveryApi,
  createSpecialtiesApi,
  createSyndicatesApi,
} from "@workspace/api"

// Read at runtime on the server; in Docker, the backend's service name
// (see .env.example). Falls back to the browser's address for local runs.
const baseUrl = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL

if (!baseUrl) {
  throw new Error(
    "API_URL is not set. Copy apps/web/.env.example to apps/web/.env.local."
  )
}

/**
 * Server client for public data (profiles, lookups): no session, so no
 * refresh. Use it only from Server Components and cached functions.
 */
const publicClient = createApiClient({ baseUrl, autoRefresh: false })

export const publicApi = {
  discovery: createDiscoveryApi(publicClient),
  specialties: createSpecialtiesApi(publicClient),
  conditions: createConditionsApi(publicClient),
  countries: createCountriesApi(publicClient),
  syndicates: createSyndicatesApi(publicClient),
}
