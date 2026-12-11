import type { ApiClient } from "../client"
import type { Specialty, SpecialtyWriteRequest } from "../types"
import type { CallOptions } from "./types"

/** The specialties Nemouw lists (public); admins add and change them */
export function createSpecialtiesApi(client: ApiClient) {
  return {
    list: (options?: CallOptions) =>
      client.get<Specialty[]>("/specialties", options),

    /** Admins. 409 SPECIALTY_CODE_TAKEN */
    create: (body: SpecialtyWriteRequest, options?: CallOptions) =>
      client.post<Specialty>("/specialties", body, options),

    /** Admins; a retired specialty is turned off (`is_active`), never deleted */
    update: (id: string, body: SpecialtyWriteRequest, options?: CallOptions) =>
      client.patch<Specialty>(`/specialties/${id}`, body, options),
  }
}

export type SpecialtiesApi = ReturnType<typeof createSpecialtiesApi>
