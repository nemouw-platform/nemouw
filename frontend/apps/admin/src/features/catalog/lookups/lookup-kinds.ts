import { HeartPulseIcon, StethoscopeIcon, type LucideIcon } from "lucide-react"

import { conditionsApi, specialtiesApi } from "@/lib/api"

import type { Lookup, LookupWriteRequest } from "./lookup-schema"

interface CallOptions {
  signal?: AbortSignal
}

/** What differs between the specialties and the conditions lists */
export interface LookupKind {
  icon: LucideIcon
  /** Every one, retired ones too */
  list: (signal: AbortSignal) => Promise<Lookup[]>
  create: (body: LookupWriteRequest, options: CallOptions) => Promise<Lookup>
  update: (
    id: string,
    body: LookupWriteRequest,
    options: CallOptions
  ) => Promise<Lookup>
  /** The 409 when the code belongs to another */
  codeTakenError: string
  /** Deleting, where the backend allows it, and its refusal while in use */
  remove?: { run: (id: string) => Promise<void>; inUseError: string }
}

export type LookupKindName = "specialties" | "conditions"

export const LOOKUP_KINDS: Record<LookupKindName, LookupKind> = {
  // A specialty is never deleted (syndicates and specialists hold it): it
  // is retired by turning it off
  specialties: {
    icon: StethoscopeIcon,
    list: (signal) => specialtiesApi.list({ signal }),
    create: specialtiesApi.create,
    update: specialtiesApi.update,
    codeTakenError: "SPECIALTY_CODE_TAKEN",
  },
  conditions: {
    icon: HeartPulseIcon,
    list: (signal) => conditionsApi.list(false, { signal }),
    create: conditionsApi.create,
    update: conditionsApi.update,
    codeTakenError: "CONDITION_CODE_TAKEN",
    remove: {
      run: (id) => conditionsApi.remove(id),
      inUseError: "CONDITION_IN_USE",
    },
  },
}
