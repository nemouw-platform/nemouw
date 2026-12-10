import { z } from "zod"

import type { FormErrorsTranslator } from "../forms/api-errors"
import { createFieldRules } from "../forms/validation"

export function createForgotSchema(
  labels: { email: string },
  t: FormErrorsTranslator
) {
  return z.object({ email: createFieldRules(t).email(labels.email) })
}

export type ForgotValues = z.infer<ReturnType<typeof createForgotSchema>>
