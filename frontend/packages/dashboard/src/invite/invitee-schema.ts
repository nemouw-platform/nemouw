import {
  createFieldRules,
  type FormErrorsTranslator,
} from "@workspace/auth/forms"

/** Named like the API bodies, so server field errors map 1:1 */
export const INVITEE_FIELDS = ["first_name", "last_name", "email"] as const

/** The backend's ValidationLimits.NAME_MAX */
const NAME_MAX_LENGTH = 100

/**
 * Who an invite goes to: their name and the email it is sent to. Spread it
 * into a form's z.object (a staff invite adds a title).
 */
export function createInviteeShape(
  labels: Record<(typeof INVITEE_FIELDS)[number], string>,
  t: FormErrorsTranslator
) {
  const rules = createFieldRules(t)
  return {
    first_name: rules.text(labels.first_name, NAME_MAX_LENGTH),
    last_name: rules.text(labels.last_name, NAME_MAX_LENGTH),
    email: rules.email(labels.email),
  }
}

export interface InviteeValues {
  first_name: string
  last_name: string
  email: string
}

export const EMPTY_INVITEE: InviteeValues = {
  first_name: "",
  last_name: "",
  email: "",
}
