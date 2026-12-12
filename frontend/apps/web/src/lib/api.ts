import {
  createApiClient,
  createAuthApi,
  createConditionsApi,
  createCountriesApi,
  createCredentialsApi,
  createDiscoveryApi,
  createLocationsApi,
  createReviewsApi,
  createSpecialistsApi,
  createSyndicatesApi,
} from "@workspace/api"

import { endSession } from "@workspace/auth/session"

import { isGuestPath } from "@/features/auth/session/routes"

// Inlined into the browser bundle at build time (see .env.example)
const baseUrl = process.env.NEXT_PUBLIC_API_URL

if (!baseUrl) {
  throw new Error(
    "NEXT_PUBLIC_API_URL is not set. Copy apps/web/.env.example to apps/web/.env.local."
  )
}

/**
 * Browser client: sends the session cookies straight to the backend. When a
 * 401 survives the automatic refresh, the session is over: sign out cleanly
 * and go to the login page (which brings the user back afterwards).
 */
export const apiClient = createApiClient({
  baseUrl,
  onSessionExpired: () => endSession(() => authApi.logout(), isGuestPath),
})

export const authApi = createAuthApi(apiClient)

export const conditionsApi = createConditionsApi(apiClient)

export const countriesApi = createCountriesApi(apiClient)

export const credentialsApi = createCredentialsApi(apiClient)

export const discoveryApi = createDiscoveryApi(apiClient)

export const locationsApi = createLocationsApi(apiClient)

export const reviewsApi = createReviewsApi(apiClient)

export const specialistsApi = createSpecialistsApi(apiClient)

export const syndicatesApi = createSyndicatesApi(apiClient)
