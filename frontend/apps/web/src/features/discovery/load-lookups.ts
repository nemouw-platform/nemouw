import { cacheLife } from "next/cache"

import { publicApi } from "@/lib/server-api"

/**
 * The names public pages show by id (specialties, conditions, countries),
 * cached for hours: they rarely change
 */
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
