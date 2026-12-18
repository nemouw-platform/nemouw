import { cacheLife } from "next/cache"
import { connection } from "next/server"
import { cache } from "react"

import { loadLookups } from "@/features/discovery/load-lookups"
import { publicApi } from "@/lib/server-api"

async function loadSyndicates() {
  "use cache"
  cacheLife("hours")
  return publicApi.syndicates.list()
}

/**
 * What the home page lists from the catalog: specialties, conditions and
 * syndicates, cached for hours. Loaded when the page is visited, never while
 * the app builds (the build has no backend). Null when the backend fails, so
 * the sections step aside rather than break the page.
 */
export const loadCatalog = cache(async () => {
  await connection()
  try {
    const [lookups, syndicates] = await Promise.all([
      loadLookups(),
      loadSyndicates(),
    ])
    return { ...lookups, syndicates }
  } catch {
    return null
  }
})
