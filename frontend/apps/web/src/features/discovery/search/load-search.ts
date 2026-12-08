import type { Locale } from "@workspace/i18n"
import { cacheLife } from "next/cache"

import {
  filtersToApi,
  type SearchFilters,
} from "@/features/discovery/search/search-params"
import { publicApi } from "@/lib/server-api"

/**
 * One page of results, cached for a few minutes per search: popular searches
 * ("speech therapy in Beirut") are not sent to the backend on every visit
 */
export async function loadSearch(filters: SearchFilters, locale: Locale) {
  "use cache"
  cacheLife("minutes")

  return publicApi.discovery.search(filtersToApi(filters, locale))
}
