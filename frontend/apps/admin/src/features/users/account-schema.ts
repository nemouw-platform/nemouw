import type { UserDetail, UserUpdateRequest } from "@workspace/api"
import {
  createFieldRules,
  type FormErrorsTranslator,
} from "@workspace/auth/forms"
import { locales } from "@workspace/i18n"
import { z } from "zod"

/** Named like the API body, so server field errors map 1:1 */
export const ACCOUNT_FIELDS = [
  "first_name",
  "last_name",
  "country_id",
  "preferred_language",
] as const

/** The backend's ValidationLimits.NAME_MAX */
const NAME_MAX_LENGTH = 100

/** The account's own fields; the country and language may be left unset */
export function createAccountSchema(
  labels: { first_name: string; last_name: string },
  t: FormErrorsTranslator
) {
  const rules = createFieldRules(t)
  return z.object({
    first_name: rules.text(labels.first_name, NAME_MAX_LENGTH),
    last_name: rules.text(labels.last_name, NAME_MAX_LENGTH),
    // "" while not set
    country_id: z.string(),
    preferred_language: z.enum(["", ...locales]),
  })
}

export type AccountValues = z.infer<ReturnType<typeof createAccountSchema>>

export function toAccountValues(user: UserDetail): AccountValues {
  const language = locales.find((l) => l === user.preferred_language)
  return {
    first_name: user.first_name ?? "",
    last_name: user.last_name ?? "",
    country_id: user.country_id ?? "",
    preferred_language: language ?? "",
  }
}

/** Every field is sent: an unset country or language is cleared (null) */
export function toAccountRequest(values: AccountValues): UserUpdateRequest {
  return {
    first_name: values.first_name,
    last_name: values.last_name,
    country_id: values.country_id || null,
    preferred_language: values.preferred_language || null,
  }
}
