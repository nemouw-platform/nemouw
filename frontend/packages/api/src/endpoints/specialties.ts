import type { ApiClient } from "../client"
import type { Specialty } from "../types"
import type { CallOptions } from "./types"

/** The specialties Nemouw lists (public) */
export function createSpecialtiesApi(client: ApiClient) {
  return {
    list: (options?: CallOptions) =>
      client.get<Specialty[]>("/specialties", options),
  }
}

export type SpecialtiesApi = ReturnType<typeof createSpecialtiesApi>
