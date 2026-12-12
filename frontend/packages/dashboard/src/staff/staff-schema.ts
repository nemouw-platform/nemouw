import type { SyndicateStaffInviteRequest } from "@workspace/api"
import {
  createFieldRules,
  type FormErrorsTranslator,
} from "@workspace/auth/forms"
import { z } from "zod"

import {
  createInviteeShape,
  EMPTY_INVITEE,
  INVITEE_FIELDS,
} from "../invite/invitee-schema"

/** Named like the API body, so server field errors map 1:1 */
export const STAFF_FIELDS = [...INVITEE_FIELDS, "title"] as const

/** The backend's ValidationLimits.NAME_MAX, for titles */
const TEXT_MAX_LENGTH = 100

export function createInviteSchema(
  labels: Record<(typeof STAFF_FIELDS)[number], string>,
  t: FormErrorsTranslator
) {
  return z.object({
    ...createInviteeShape(labels, t),
    title: createFieldRules(t).text(labels.title, TEXT_MAX_LENGTH),
  })
}

export type InviteValues = z.infer<ReturnType<typeof createInviteSchema>>

export const EMPTY_INVITE: InviteValues = { ...EMPTY_INVITEE, title: "" }

export function toInviteRequest(
  values: InviteValues
): SyndicateStaffInviteRequest {
  return { ...values }
}

/** Editing a member: only the title can change */
export function createTitleSchema(label: string, t: FormErrorsTranslator) {
  return z.object({
    title: createFieldRules(t).text(label, TEXT_MAX_LENGTH),
  })
}

/** Fixing a pending invite: only the email can change */
export function createEmailSchema(label: string, t: FormErrorsTranslator) {
  return z.object({ email: createFieldRules(t).email(label) })
}
