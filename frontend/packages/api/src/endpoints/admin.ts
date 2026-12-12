import type { ApiClient } from "../client"
import type {
  Role,
  SpecialistManagementPage,
  UserDetail,
  UserPage,
  UserStatus,
  UserUpdateRequest,
} from "../types"
import { withQuery } from "./query"
import type { SpecialistListParams } from "./syndicates"
import type { CallOptions } from "./types"

/** Filters of the list of every specialist, on top of a syndicate's */
export interface AdminSpecialistListParams extends SpecialistListParams {
  syndicate_id?: string
  specialty_id?: string
  country_id?: string
}

/** Narrows GET /admin/users; every filter is optional */
export interface UserListParams {
  role?: Role
  user_status?: UserStatus
  /** Part of a name or email */
  search?: string
  /** From 1 */
  page?: number
  /** Up to 100 */
  page_size?: number
}

const userPath = (userId: string, action = "") =>
  `/admin/users/${userId}${action}`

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

    /** Every account, of any role, a page at a time */
    listUsers: (params: UserListParams = {}, options?: CallOptions) =>
      client.get<UserPage>(withQuery("/admin/users", { ...params }), options),

    getUser: (userId: string, options?: CallOptions) =>
      client.get<UserDetail>(userPath(userId), options),

    /** The account's name, country and language; role and status have their own calls */
    updateUser: (
      userId: string,
      body: UserUpdateRequest,
      options?: CallOptions
    ) => client.patch<UserDetail>(userPath(userId), body, options),

    /**
     * Blocks the account's logins; a specialist's verification stays as it
     * is. 409 INVALID_TARGET for admins (they have their own) and deleted
     * accounts.
     */
    suspendUser: (userId: string, options?: CallOptions) =>
      client.post<UserDetail>(userPath(userId, "/suspend"), undefined, options),

    /** Lets a suspended account log in again. 409 as for suspendUser */
    unsuspendUser: (userId: string, options?: CallOptions) =>
      client.post<UserDetail>(
        userPath(userId, "/unsuspend"),
        undefined,
        options
      ),
  }
}

export type AdminApi = ReturnType<typeof createAdminApi>
