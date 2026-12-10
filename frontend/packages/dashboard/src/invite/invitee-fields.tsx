"use client"

import { FormTextField } from "@workspace/ui/components/form/form-field"
import { useTranslations } from "next-intl"
import type { FieldError, Path, UseFormReturn } from "react-hook-form"

import type { InviteeValues } from "./invitee-schema"

/**
 * The invitee's first and last name and email, as three fields of the
 * caller's grid. Labels for createInviteeShape: `useInviteeLabels`.
 */
export function InviteeFields<T extends InviteeValues>({
  form,
}: {
  form: UseFormReturn<T>
}) {
  const t = useTranslations("Invite")
  const field = (name: keyof InviteeValues) => ({
    ...form.register(name as Path<T>),
    error: form.formState.errors[name] as FieldError | undefined,
  })

  return (
    <>
      <FormTextField
        id="first_name"
        required
        autoComplete="off"
        label={t("firstName")}
        placeholder={t("firstNamePlaceholder")}
        {...field("first_name")}
      />
      <FormTextField
        id="last_name"
        required
        autoComplete="off"
        label={t("lastName")}
        placeholder={t("lastNamePlaceholder")}
        {...field("last_name")}
      />
      <FormTextField
        id="email"
        type="email"
        dir="ltr"
        required
        autoComplete="off"
        label={t("email")}
        placeholder={t("emailPlaceholder")}
        description={t("emailHint")}
        {...field("email")}
      />
    </>
  )
}

/** The labels createInviteeShape names its errors by */
export function useInviteeLabels() {
  const t = useTranslations("Invite")
  return {
    first_name: t("firstName"),
    last_name: t("lastName"),
    email: t("email"),
  }
}
