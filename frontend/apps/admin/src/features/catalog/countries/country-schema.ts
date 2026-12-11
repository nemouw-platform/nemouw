import type { Country, CountryWriteRequest } from "@workspace/api"
import {
  createFieldRules,
  type FormErrorsTranslator,
} from "@workspace/auth/forms"
import { z } from "zod"

/** Named by the API alike, so server field errors map 1:1 */
export const COUNTRY_FIELDS = [
  "name",
  "iso_code",
  "currency_code",
  "phone_code",
  "region",
] as const

/** The backend's TEXT_MAX */
const TEXT_MAX_LENGTH = 100

/** The backend's rules; it stores both codes in capitals */
const ISO_PATTERN = /^[A-Za-z]{2}$/
const CURRENCY_PATTERN = /^[A-Za-z]{3}$/
const PHONE_CODE_PATTERN = /^\+\d{1,4}$/

export function createCountrySchema(
  labels: { name: string; iso: string; currency: string; phoneCode: string },
  t: FormErrorsTranslator,
  messages: {
    isoFormat: string
    currencyFormat: string
    phoneCodeFormat: string
  }
) {
  const rules = createFieldRules(t)
  const code = (label: string, pattern: RegExp, message: string) =>
    rules
      .text(label, TEXT_MAX_LENGTH)
      .refine((value) => pattern.test(value), { message })
  return z.object({
    name: rules.text(labels.name, TEXT_MAX_LENGTH),
    iso_code: code(labels.iso, ISO_PATTERN, messages.isoFormat),
    currency_code: code(
      labels.currency,
      CURRENCY_PATTERN,
      messages.currencyFormat
    ),
    phone_code: code(
      labels.phoneCode,
      PHONE_CODE_PATTERN,
      messages.phoneCodeFormat
    ),
    region: rules.optionalText(TEXT_MAX_LENGTH),
    is_active: z.boolean(),
  })
}

export type CountryValues = z.infer<ReturnType<typeof createCountrySchema>>

export function toCountryValues(country?: Country): CountryValues {
  return {
    name: country?.name ?? "",
    iso_code: country?.iso_code ?? "",
    currency_code: country?.currency_code ?? "",
    phone_code: country?.phone_code ?? "",
    region: country?.region ?? "",
    is_active: country?.is_active ?? true,
  }
}

/** Codes in capitals, as the backend keeps them; a blank region clears it */
export function toCountryRequest(values: CountryValues): CountryWriteRequest {
  return {
    ...values,
    iso_code: values.iso_code.toUpperCase(),
    currency_code: values.currency_code.toUpperCase(),
  }
}
