import { isApiError, type SpecialistPublicProfile } from "@workspace/api"
import type { Locale } from "@workspace/i18n"
import { cacheLife, cacheTag } from "next/cache"

import { publicApi } from "@/lib/server-api"

/**
 * A public profile, cached for a few minutes (edits show soon after, and a
 * popular profile is not fetched on every visit). Null when there is no
 * such discoverable specialist.
 */
export async function loadPublicProfile(
  username: string,
  locale: Locale
): Promise<SpecialistPublicProfile | null> {
  "use cache"
  cacheLife("minutes")
  cacheTag(`specialist:${username.toLowerCase()}`)

  try {
    return await publicApi.discovery.profile(username, locale)
  } catch (error) {
    if (isApiError(error) && error.status === 404) return null
    throw error
  }
}

/** The names a profile shows by id: specialties, conditions, countries */
export async function loadLookups() {
  "use cache"
  cacheLife("hours")

  const [specialties, conditions, countries] = await Promise.all([
    publicApi.specialties.list(),
    publicApi.conditions.list(false),
    publicApi.countries.list(false),
  ])
  return { specialties, conditions, countries }
}

export type Lookups = Awaited<ReturnType<typeof loadLookups>>
