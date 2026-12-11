import type { ApiClient } from "../client"
import type { Condition, ConditionWriteRequest } from "../types"
import type { CallOptions } from "./types"

/** The conditions specialists can treat (public, one list for every specialty) */
export function createConditionsApi(client: ApiClient) {
  return {
    /** Only the ones in use, unless `activeOnly` is false */
    list: (activeOnly = true, options?: CallOptions) =>
      client.get<Condition[]>(
        activeOnly ? "/conditions?is_active=true" : "/conditions",
        options
      ),

    /** Admins. 409 CONDITION_CODE_TAKEN */
    create: (body: ConditionWriteRequest, options?: CallOptions) =>
      client.post<Condition>("/conditions", body, options),

    /** Admins */
    update: (id: string, body: ConditionWriteRequest, options?: CallOptions) =>
      client.patch<Condition>(`/conditions/${id}`, body, options),

    /** Admins. 409 CONDITION_IN_USE while specialists treat it */
    remove: (id: string, options?: CallOptions) =>
      client.delete<void>(`/conditions/${id}`, options),
  }
}

export type ConditionsApi = ReturnType<typeof createConditionsApi>
