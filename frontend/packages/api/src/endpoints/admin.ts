import type { ApiClient } from "../client"
import type { SpecialistManagementPage } from "../types"
import { withQuery } from "./query"
import type { SpecialistListParams } from "./syndicates"
import type { CallOptions } from "./types"

/** Filters of the list of every specialist, on top of a syndicate's */
export interface AdminSpecialistListParams extends SpecialistListParams {
  syndicate_id?: string
  specialty_id?: string
  country_id?: string
}

/** What only admins reach: every account and specialist, across syndicates */
export function createAdminApi(client: ApiClient) {
  return {
    /**
     * Every specialist, a page at a time: those awaiting review (pending,
     * active account) first, oldest first, then everyone else, newest
     * first. `search` matches username, full name or member number.
     */
    listSpecialists: (
      params: AdminSpecialistListParams = {},
      options?: CallOptions
    ) =>
      client.get<SpecialistManagementPage>(
        withQuery("/admin/specialists", { ...params }),
        options
      ),
  }
}

export type AdminApi = ReturnType<typeof createAdminApi>
