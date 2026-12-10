"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import {
  isApiError,
  type Country,
  type Specialty,
  type SyndicateResponse,
} from "@workspace/api"
import { applyFieldErrors, useFormRequest } from "@workspace/auth/forms"
import {
  PhoneInput,
  phoneCountryOf,
  useCountryOptions,
} from "@workspace/dashboard/phone"
import { localizedLabel } from "@workspace/i18n"
import { FormCard } from "@workspace/ui/components/form/form-card"
import { FormControllerField } from "@workspace/ui/components/form/form-controller-field"
import { FormTextField } from "@workspace/ui/components/form/form-field"
import { SelectControl } from "@workspace/ui/components/form/select-control"
import { SubmitButton } from "@workspace/ui/components/form/submit-button"
import { useLocale, useTranslations } from "next-intl"
import * as React from "react"
import { useForm, useWatch } from "react-hook-form"

import {
  CREATE_FIELDS,
  createSyndicateCreateSchema,
  EMPTY_SYNDICATE,
  toCreateRequest,
  type SyndicateCreateValues,
} from "@/features/syndicates/create-schema"
import { syndicatesApi } from "@/lib/api"

/**
 * Sets up a syndicate and its owner. The owner gets an email with a link to
 * choose a password; until then the invite shows as pending on its staff.
 */
export function CreateSyndicateForm({
  specialties,
  countries,
  onSaved,
  onCancel,
}: {
  /** The choices: only those in service */
  specialties: readonly Specialty[]
  countries: readonly Country[]
  onSaved: (syndicate: SyndicateResponse) => void
  onCancel: () => void
}) {
  const t = useTranslations("Syndicates.create")
  const tFormErrors = useTranslations("Form.errors")
  const locale = useLocale()
  const schema = React.useMemo(
    () =>
      createSyndicateCreateSchema(
        {
          name: t("name"),
          specialty_id: t("specialty"),
          country_id: t("country"),
          contact_email: t("contactEmail"),
          owner_first_name: t("ownerFirstName"),
          owner_last_name: t("ownerLastName"),
          owner_email: t("ownerEmail"),
        },
        tFormErrors,
        { phoneFormat: t("phoneFormat") }
      ),
    [t, tFormErrors]
  )
  const form = useForm<SyndicateCreateValues>({
    resolver: zodResolver(schema),
    defaultValues: EMPTY_SYNDICATE,
    mode: "onTouched",
  })
  const save = useFormRequest(
    (signal, values: SyndicateCreateValues) =>
      syndicatesApi.create(toCreateRequest(values), { signal }),
    {
      onSuccess: onSaved,
      onError: (error) => {
        if (isApiError(error) && error.code === "SYNDICATE_EXISTS") {
          form.setError(
            "specialty_id",
            { message: t("exists") },
            { shouldFocus: true }
          )
          return true
        }
        if (isApiError(error) && error.code === "EMAIL_TAKEN") {
          form.setError(
            "owner_email",
            { message: t("emailTaken") },
            { shouldFocus: true }
          )
          return true
        }
        return applyFieldErrors(form, error, CREATE_FIELDS, tFormErrors)
      },
    }
  )
  const { errors } = form.formState

  // The phone field starts on the syndicate's country
  const countryId = useWatch({ control: form.control, name: "country_id" })
  const countryOptions = useCountryOptions(countries)
  const specialtyOptions = specialties.map((specialty) => ({
    value: specialty.id ?? "",
    label: localizedLabel(specialty, locale),
  }))

  return (
    <FormCard
      title={t("title")}
      description={t("description")}
      onSubmit={form.handleSubmit((values) => save.run(values))}
      formError={save.formError}
      cancel={{ label: t("cancel"), onClick: onCancel }}
      submit={
        <SubmitButton
          pending={save.isPending}
          pendingLabel={t("creating")}
          size="default"
        >
          {t("submit")}
        </SubmitButton>
      }
    >
      <FormTextField
        id="name"
        required
        autoComplete="off"
        label={t("name")}
        placeholder={t("namePlaceholder")}
        error={errors.name}
        {...form.register("name")}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <FormControllerField
          name="specialty_id"
          control={form.control}
          required
          label={t("specialty")}
          error={errors.specialty_id}
          render={(props) => (
            <SelectControl
              {...props}
              options={specialtyOptions}
              placeholder={t("specialtyPlaceholder")}
            />
          )}
        />
        <FormControllerField
          name="country_id"
          control={form.control}
          required
          label={t("country")}
          error={errors.country_id}
          render={(props) => (
            <SelectControl
              {...props}
              options={countryOptions}
              placeholder={t("countryPlaceholder")}
            />
          )}
        />
        <FormTextField
          id="contact_email"
          type="email"
          dir="ltr"
          required
          autoComplete="off"
          label={t("contactEmail")}
          placeholder={t("contactEmailPlaceholder")}
          error={errors.contact_email}
          {...form.register("contact_email")}
        />
        <FormControllerField
          name="contact_phone"
          control={form.control}
          label={t("contactPhone")}
          error={errors.contact_phone}
          render={(props) => (
            <PhoneInput
              {...props}
              defaultCountry={phoneCountryOf(countries, countryId)}
            />
          )}
        />
      </div>
      <div className="flex flex-col gap-5 border-t pt-5">
        <div className="flex flex-col gap-1">
          <h3 className="text-sm font-medium">{t("owner")}</h3>
          <p className="text-sm text-pretty text-muted-foreground">
            {t("ownerHint")}
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <FormTextField
            id="owner_first_name"
            required
            autoComplete="off"
            label={t("ownerFirstName")}
            placeholder={t("ownerFirstNamePlaceholder")}
            error={errors.owner_first_name}
            {...form.register("owner_first_name")}
          />
          <FormTextField
            id="owner_last_name"
            required
            autoComplete="off"
            label={t("ownerLastName")}
            placeholder={t("ownerLastNamePlaceholder")}
            error={errors.owner_last_name}
            {...form.register("owner_last_name")}
          />
        </div>
        <FormTextField
          id="owner_email"
          type="email"
          dir="ltr"
          required
          autoComplete="off"
          label={t("ownerEmail")}
          placeholder={t("ownerEmailPlaceholder")}
          error={errors.owner_email}
          {...form.register("owner_email")}
        />
      </div>
    </FormCard>
  )
}
