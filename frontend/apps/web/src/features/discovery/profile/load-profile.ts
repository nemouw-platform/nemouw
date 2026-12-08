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
