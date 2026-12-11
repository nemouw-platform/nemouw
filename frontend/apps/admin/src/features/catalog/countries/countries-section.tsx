"use client"

import { isApiError, type Country } from "@workspace/api"
import { CrudList, CrudRow } from "@workspace/dashboard/crud"
import { regionName } from "@workspace/i18n"
import { GlobeIcon } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"

import { countriesApi } from "@/lib/api"

import { RetiredBadge } from "../retired-badge"
import { CountryForm } from "./country-form"

const keyOf = (country: Country) => country.id ?? ""

const loadAll = (signal: AbortSignal) => countriesApi.list(false, { signal })

/** /catalog/countries: search, add, edit, take out of service, delete */
export function CountriesSection() {
  const t = useTranslations("Catalog.countries")
  const tCatalog = useTranslations("Catalog")
  const locale = useLocale()
  // In the page's language; the backend names countries in English
  const nameOf = (country: Country) =>
    regionName(country.iso_code ?? "", locale) ?? country.name ?? ""

  return (
    <CrudList<Country>
      texts={{
        add: t("add"),
        list: t("list"),
        searchLabel: t("searchLabel"),
        searchPlaceholder: t("searchPlaceholder"),
        empty: t("empty"),
        noMatch: (search) => t("noMatch", { search }),
      }}
      icon={GlobeIcon}
      load={loadAll}
      getKey={keyOf}
      compare={(a, b) => nameOf(a).localeCompare(nameOf(b), locale)}
      matches={(country, search) =>
        [nameOf(country), country.name, country.iso_code, country.phone_code]
          .join(" ")
          .toLowerCase()
          .includes(search.trim().toLowerCase())
      }
      renderRow={(country, { edit, removed }) => (
        <CrudRow
          title={nameOf(country)}
          detail={
            <span dir="ltr">
              {[country.iso_code, country.phone_code, country.currency_code]
                .filter(Boolean)
                .join(" · ")}
            </span>
          }
          badges={
            !country.is_active && (
              <RetiredBadge>{tCatalog("retired")}</RetiredBadge>
            )
          }
          onEdit={edit}
          remove={{
            title: t("deleteTitle", { name: nameOf(country) }),
            description: t("deleteDescription"),
            onConfirm: async () => {
              await countriesApi.remove(keyOf(country))
              removed()
            },
            errorMessage: (error) =>
              isApiError(error) && error.code === "COUNTRY_IN_USE"
                ? t("inUse")
                : null,
          }}
        />
      )}
      renderForm={(props) => <CountryForm {...props} />}
    />
  )
}
