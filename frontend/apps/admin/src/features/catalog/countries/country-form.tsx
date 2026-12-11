"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import type { Country } from "@workspace/api"
import {
  applyCodeErrors,
  applyFieldErrors,
  useFormRequest,
} from "@workspace/auth/forms"
import type { CrudFormProps } from "@workspace/dashboard/crud"
import { FormCard } from "@workspace/ui/components/form/form-card"
import { FormCheckboxField } from "@workspace/ui/components/form/form-checkbox-field"
import { FormTextField } from "@workspace/ui/components/form/form-field"
import { SubmitButton } from "@workspace/ui/components/form/submit-button"
import { useTranslations } from "next-intl"
import * as React from "react"
import { useForm } from "react-hook-form"

import { countriesApi } from "@/lib/api"

import {
  COUNTRY_FIELDS,
  createCountrySchema,
  toCountryRequest,
  toCountryValues,
  type CountryValues,
} from "./country-schema"

/** Adds a country, or changes one */
export function CountryForm({
  item,
  onSaved,
  onCancel,
}: CrudFormProps<Country>) {
  const t = useTranslations("Catalog.countries")
  const tForm = useTranslations("Catalog.lookupForm")
  const tFormErrors = useTranslations("Form.errors")
  const schema = React.useMemo(
    () =>
      createCountrySchema(
        {
          name: t("name"),
          iso: t("iso"),
          currency: t("currency"),
          phoneCode: t("phoneCode"),
        },
        tFormErrors,
        {
          isoFormat: t("isoFormat"),
          currencyFormat: t("currencyFormat"),
          phoneCodeFormat: t("phoneCodeFormat"),
        }
      ),
    [t, tFormErrors]
  )
  const form = useForm<CountryValues>({
    resolver: zodResolver(schema),
    defaultValues: toCountryValues(item),
    mode: "onTouched",
  })
  const save = useFormRequest(
    (signal, values: CountryValues) => {
      const body = toCountryRequest(values)
      return item?.id
        ? countriesApi.update(item.id, body, { signal })
        : countriesApi.create(body, { signal })
    },
    {
      onSuccess: onSaved,
      onError: (error) =>
        applyCodeErrors(form, error, {
          ISO_CODE_TAKEN: { field: "iso_code", message: t("isoTaken") },
        }) || applyFieldErrors(form, error, COUNTRY_FIELDS, tFormErrors),
    }
  )
  const { errors } = form.formState

  return (
    <FormCard
      title={item ? t("editTitle") : t("createTitle")}
      description={t("formDescription")}
      onSubmit={form.handleSubmit((values) => save.run(values))}
      formError={save.formError}
      cancel={{ label: tForm("cancel"), onClick: onCancel }}
      submit={
        <SubmitButton
          pending={save.isPending}
          pendingLabel={tForm("saving")}
          size="default"
        >
          {item ? tForm("save") : tForm("create")}
        </SubmitButton>
      }
    >
      <FormTextField
        id="name"
        dir="ltr"
        lang="en"
        required
        autoComplete="off"
        label={t("name")}
        placeholder={t("namePlaceholder")}
        description={t("nameHint")}
        error={errors.name}
        {...form.register("name")}
      />
      <div className="grid gap-5 sm:grid-cols-3">
        <FormTextField
          id="iso_code"
          dir="ltr"
          required
          autoComplete="off"
          className="uppercase"
          label={t("iso")}
          placeholder={t("isoPlaceholder")}
          error={errors.iso_code}
          {...form.register("iso_code")}
        />
        <FormTextField
          id="currency_code"
          dir="ltr"
          required
          autoComplete="off"
          className="uppercase"
          label={t("currency")}
          placeholder={t("currencyPlaceholder")}
          error={errors.currency_code}
          {...form.register("currency_code")}
        />
        <FormTextField
          id="phone_code"
          dir="ltr"
          required
          autoComplete="off"
          inputMode="tel"
          label={t("phoneCode")}
          placeholder={t("phoneCodePlaceholder")}
          error={errors.phone_code}
          {...form.register("phone_code")}
        />
      </div>
      <FormTextField
        id="region"
        dir="ltr"
        autoComplete="off"
        label={t("region")}
        placeholder={t("regionPlaceholder")}
        error={errors.region}
        {...form.register("region")}
      />
      <FormCheckboxField
        name="is_active"
        control={form.control}
        label={tForm("active")}
        description={t("activeHint")}
      />
    </FormCard>
  )
}
