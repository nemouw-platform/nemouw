"use client"

import { FormPasswordField } from "@workspace/ui/components/password-input"
import { useTranslations } from "next-intl"

type PasswordFieldProps = Omit<
  React.ComponentProps<typeof FormPasswordField>,
  "showLabel" | "hideLabel"
>

/** The shared password field, with the show / hide toggle labelled */
export function PasswordField(props: PasswordFieldProps) {
  const t = useTranslations("Auth.password")
  return (
    <FormPasswordField showLabel={t("show")} hideLabel={t("hide")} {...props} />
  )
}
