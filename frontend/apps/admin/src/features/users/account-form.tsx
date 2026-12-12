"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import type { Country, UserDetail } from "@workspace/api"
import { applyFieldErrors, useFormRequest } from "@workspace/auth/forms"
import { useCountryOptions } from "@workspace/dashboard/phone"
import { localeNames, locales } from "@workspace/i18n"
import { FormCard } from "@workspace/ui/components/form/form-card"
import { FormControllerField } from "@workspace/ui/components/form/form-controller-field"
import { FormTextField } from "@workspace/ui/components/form/form-field"
import { SelectControl } from "@workspace/ui/components/form/select-control"
import { SubmitButton } from "@workspace/ui/components/form/submit-button"
import { useTranslations } from "next-intl"
import * as React from "react"
import { useForm } from "react-hook-form"

import {
  ACCOUNT_FIELDS,
  createAccountSchema,
  toAccountRequest,
  toAccountValues,
  type AccountValues,
} from "@/features/users/account-schema"
import { adminApi } from "@/lib/api"

/** An account's name, country and the language its emails are written in */
export function AccountForm({
  user,
  countries,
  onSaved,
}: {
  user: UserDetail
  /** Every country; those out of service only when the account has one */
  countries: readonly Country[]
  onSaved: (user: UserDetail) => void
}) {
  const t = useTranslations("Users.form")
  const tFormErrors = useTranslations("Form.errors")
  const schema = React.useMemo(
    () =>
      createAccountSchema(
        { first_name: t("firstName"), last_name: t("lastName") },
        tFormErrors
      ),
    [t, tFormErrors]
  )
  const form = useForm<AccountValues>({
    resolver: zodResolver(schema),
    defaultValues: toAccountValues(user),
    mode: "onTouched",
  })
  const save = useFormRequest(
    (signal, values: AccountValues) =>
      adminApi.updateUser(user.id ?? "", toAccountRequest(values), { signal }),
    {
      onSuccess: (saved) => {
        onSaved(saved)
        form.reset(toAccountValues(saved))
      },
      onError: (error) =>
        applyFieldErrors(form, error, ACCOUNT_FIELDS, tFormErrors),
    }
  )
  const { errors, isDirty } = form.formState
  const countryOptions = useCountryOptions(
    countries.filter((c) => c.is_active || c.id === user.country_id)
  )
  const languageOptions = locales.map((locale) => ({
    value: locale,
    label: localeNames[locale],
  }))

  return (
    <FormCard
      title={t("title")}
      description={t("description")}
      onSubmit={form.handleSubmit((values) => save.run(values))}
      formError={save.formError}
      savedMessage={save.succeeded && !isDirty ? t("saved") : undefined}
      submit={
        <SubmitButton
          pending={save.isPending}
          pendingLabel={t("saving")}
          size="default"
        >
          {t("save")}
        </SubmitButton>
      }
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <FormTextField
          id="first_name"
          required
          autoComplete="off"
          label={t("firstName")}
          placeholder={t("firstNamePlaceholder")}
          error={errors.first_name}
          {...form.register("first_name")}
        />
        <FormTextField
          id="last_name"
          required
          autoComplete="off"
          label={t("lastName")}
          placeholder={t("lastNamePlaceholder")}
          error={errors.last_name}
          {...form.register("last_name")}
        />
        <FormControllerField
          name="country_id"
          control={form.control}
          label={t("country")}
          error={errors.country_id}
          render={(props) => (
            <SelectControl
              {...props}
              options={countryOptions}
              placeholder={t("notSet")}
              noneLabel={t("notSet")}
            />
          )}
        />
        <FormControllerField
          name="preferred_language"
          control={form.control}
          label={t("language")}
          description={t("languageHint")}
          error={errors.preferred_language}
          render={(props) => (
            <SelectControl
              {...props}
              options={languageOptions}
              placeholder={t("notSet")}
              noneLabel={t("notSet")}
            />
          )}
        />
      </div>
    </FormCard>
  )
}
