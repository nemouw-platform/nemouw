import type { FormErrorsTranslator } from "@workspace/auth/forms"
import { describe, expect, it } from "vitest"

import {
  createCountrySchema,
  toCountryRequest,
  toCountryValues,
} from "./countries/country-schema"
import { createLookupSchema, toLookupValues } from "./lookups/lookup-schema"

const t = ((key: string) => key) as FormErrorsTranslator

const lookup = createLookupSchema(
  { code: "Code", name: "Name", label: "Label" },
  t,
  { codeFormat: "codeFormat" }
)

const country = createCountrySchema(
  { name: "Name", iso: "ISO", currency: "Currency", phoneCode: "Phone" },
  t,
  {
    isoFormat: "isoFormat",
    currencyFormat: "currencyFormat",
    phoneCodeFormat: "phoneCodeFormat",
  }
)

const errorOf = (result: { error?: { issues: { message: string }[] } }) =>
  result.error?.issues[0]?.message

describe("specialty and condition form", () => {
  const values = {
    ...toLookupValues(),
    code: " speech_therapy ",
    name: "Speech therapy",
    label: "Speech therapist",
  }

  it("takes the backend's code shape, trimmed", () => {
    expect(lookup.parse(values).code).toBe("speech_therapy")
    for (const code of ["Speech", "1speech", "s", "speech-therapy"])
      expect(errorOf(lookup.safeParse({ ...values, code }))).toBe("codeFormat")
  })

  it("starts a new one in use, with blank translations", () => {
    expect(toLookupValues()).toMatchObject({ is_active: true, label_fr: "" })
  })
})

describe("country form", () => {
  const values = {
    ...toCountryValues(),
    name: "Cyprus",
    iso_code: "cy",
    currency_code: "eur",
    phone_code: "+357",
  }

  it("sends both codes in capitals", () => {
    expect(toCountryRequest(country.parse(values))).toMatchObject({
      iso_code: "CY",
      currency_code: "EUR",
      phone_code: "+357",
    })
  })

  it("refuses codes of the wrong shape", () => {
    const bad = (patch: object) =>
      errorOf(country.safeParse({ ...values, ...patch }))
    expect(bad({ iso_code: "CYP" })).toBe("isoFormat")
    expect(bad({ currency_code: "EU" })).toBe("currencyFormat")
    expect(bad({ phone_code: "357" })).toBe("phoneCodeFormat")
    expect(bad({ phone_code: "+35712" })).toBe("phoneCodeFormat")
  })
})
