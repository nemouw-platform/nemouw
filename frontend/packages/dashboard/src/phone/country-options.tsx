"use client"

import type { Country } from "@workspace/api"
import { regionName } from "@workspace/i18n"
import type { SelectOption } from "@workspace/ui/components/form/select-control"
import { isSupportedCountry, type CountryCode } from "libphonenumber-js"
import { useLocale } from "next-intl"

import { CountryFlag } from "./country-flag"

/**
 * Countries as a select's options: named in the page's language (the
 * backend stores English names), each with its flag
 */
export function useCountryOptions(
  countries: readonly Country[]
): SelectOption[] {
  const locale = useLocale()
  return countries.map((country) => ({
    value: country.id ?? "",
    label: regionName(country.iso_code ?? "", locale) ?? country.name ?? "",
    icon:
      country.iso_code && isSupportedCountry(country.iso_code) ? (
        <CountryFlag country={country.iso_code} />
      ) : undefined,
  }))
}

/** The phone field's starting country for a picked country id, if it has one */
export function phoneCountryOf(
  countries: readonly Country[],
  countryId: string
): CountryCode | undefined {
  const isoCode = countries.find(
    (country) => country.id === countryId
  )?.iso_code
  return isoCode && isSupportedCountry(isoCode) ? isoCode : undefined
}
