"use client"

import type { Country, Specialty } from "@workspace/api"
import { localizedLabel, regionName } from "@workspace/i18n"
import { useLoad } from "@workspace/ui/hooks/use-load"
import { useLocale } from "next-intl"
import * as React from "react"

import { countriesApi, specialtiesApi } from "@/lib/api"

/**
 * Every specialty and country, retired ones too (a record may still use
 * one), loaded once: the names on syndicates and accounts (theirs are only
 * ids) and the choices of their forms. Until they load, names are blank.
 */
export function useLookups() {
  const locale = useLocale()
  const load = useLoad((signal) =>
    Promise.all([
      specialtiesApi.list({ signal }),
      countriesApi.list(false, { signal }),
    ])
  )
  const [specialties, countries] = load.data ?? [NO_SPECIALTIES, NO_COUNTRIES]

  return React.useMemo(() => {
    const specialtyById = new Map(specialties.map((s) => [s.id ?? "", s]))
    const countryById = new Map(countries.map((c) => [c.id ?? "", c]))
    return {
      specialties,
      countries,
      failed: load.failed,
      retry: load.retry,
      specialtyLabel: (id: string | undefined) => {
        const specialty = specialtyById.get(id ?? "")
        return specialty ? localizedLabel(specialty, locale) : ""
      },
      /** In the page's language (the backend names countries in English) */
      countryName: (id: string | undefined) => {
        const country = countryById.get(id ?? "")
        if (!country) return ""
        return regionName(country.iso_code ?? "", locale) ?? country.name ?? ""
      },
    }
  }, [specialties, countries, load.failed, load.retry, locale])
}

const NO_SPECIALTIES: Specialty[] = []
const NO_COUNTRIES: Country[] = []
