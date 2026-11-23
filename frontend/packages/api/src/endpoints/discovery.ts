import type { ApiClient } from "../client"
import type { ApiLocale, SpecialistPublicProfile } from "../types"
import type { CallOptions } from "./types"

/** What patients see: verified specialists only (public, no session needed) */
export function createDiscoveryApi(client: ApiClient) {
  return {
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
  }
}

export type DiscoveryApi = ReturnType<typeof createDiscoveryApi>
