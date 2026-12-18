import type { Specialty, SpecialtyWriteRequest } from "@workspace/api"
import {
  createFieldRules,
  type FormErrorsTranslator,
} from "@workspace/auth/forms"
import { z } from "zod"

/**
 * A specialty or a condition: the same fields, named by the API alike (so
 * server field errors map 1:1)
 */
export const LOOKUP_FIELDS = [
  "code",
  "name",
  "label",
  "label_fr",
  "label_ar",
  "description",
] as const

/** The backend's ValidationLimits: TEXT_MAX and DESCRIPTION_MAX */
const TEXT_MAX_LENGTH = 100
const DESCRIPTION_MAX_LENGTH = 1000

/** The backend's code rule: a lowercase letter, then letters, digits, _ */
const CODE_PATTERN = /^[a-z][a-z0-9_]{1,49}$/

export function createLookupSchema(
  labels: { code: string; name: string; label: string },
  t: FormErrorsTranslator,
  messages: { codeFormat: string }
) {
  const rules = createFieldRules(t)
  return z.object({
    code: rules
      .text(labels.code, 50)
      .refine((value) => CODE_PATTERN.test(value), {
        message: messages.codeFormat,
      }),
    name: rules.text(labels.name, TEXT_MAX_LENGTH),
    label: rules.text(labels.label, TEXT_MAX_LENGTH),
    label_fr: rules.optionalText(TEXT_MAX_LENGTH),
    label_ar: rules.optionalText(TEXT_MAX_LENGTH),
    description: rules.optionalText(DESCRIPTION_MAX_LENGTH),
    is_active: z.boolean(),
  })
}

export type LookupValues = z.infer<ReturnType<typeof createLookupSchema>>

/** A specialty or condition as the API sends and takes it */
export type Lookup = Specialty
export type LookupWriteRequest = SpecialtyWriteRequest

export function toLookupValues(item?: Lookup): LookupValues {
  return {
    code: item?.code ?? "",
    name: item?.name ?? "",
    label: item?.label ?? "",
    label_fr: item?.label_fr ?? "",
    label_ar: item?.label_ar ?? "",
    description: item?.description ?? "",
    is_active: item?.is_active ?? true,
  }
}

/** The values are already trimmed; blank optional texts clear the field */
export function toLookupRequest(values: LookupValues): LookupWriteRequest {
  return values
}
