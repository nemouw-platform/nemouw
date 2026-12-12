import type { SyndicateCreateRequest } from "@workspace/api"
import {
  createFieldRules,
  type FormErrorsTranslator,
} from "@workspace/auth/forms"
import { optionalPhone } from "@workspace/dashboard/phone"
import { z } from "zod"

/** Named like the API body, so server field errors map 1:1 */
export const CREATE_FIELDS = [
  "name",
  "specialty_id",
  "country_id",
  "contact_email",
  "contact_phone",
  "owner_first_name",
  "owner_last_name",
  "owner_email",
] as const

type CreateField = (typeof CREATE_FIELDS)[number]

/** The backend's ValidationLimits.NAME_MAX, for every name */
const NAME_MAX_LENGTH = 100

/**
 * A new syndicate and its owner, who gets an email to set a password. One
 * syndicate per specialty and country (the backend's SYNDICATE_EXISTS).
 */
export function createSyndicateCreateSchema(
  labels: Record<Exclude<CreateField, "contact_phone">, string>,
  t: FormErrorsTranslator,
  messages: { phoneFormat: string }
) {
  const rules = createFieldRules(t)
  return z.object({
    name: rules.text(labels.name, NAME_MAX_LENGTH),
    specialty_id: rules.choice(labels.specialty_id),
    country_id: rules.choice(labels.country_id),
    contact_email: rules.email(labels.contact_email),
    contact_phone: optionalPhone(messages.phoneFormat),
    owner_first_name: rules.text(labels.owner_first_name, NAME_MAX_LENGTH),
    owner_last_name: rules.text(labels.owner_last_name, NAME_MAX_LENGTH),
    owner_email: rules.email(labels.owner_email),
  })
}

export type SyndicateCreateValues = z.infer<
  ReturnType<typeof createSyndicateCreateSchema>
>

export const EMPTY_SYNDICATE: SyndicateCreateValues = {
  name: "",
  specialty_id: "",
  country_id: "",
  contact_email: "",
  contact_phone: "",
  owner_first_name: "",
  owner_last_name: "",
  owner_email: "",
}

/** A blank phone is left out */
export function toCreateRequest({
  contact_phone,
  ...values
}: SyndicateCreateValues): SyndicateCreateRequest {
  return { ...values, ...(contact_phone && { contact_phone }) }
}
