"use client"

import { FormAlert } from "@workspace/ui/components/form/form-alert"
import { SubmitButton } from "@workspace/ui/components/form/submit-button"
import { zodResolver } from "@hookform/resolvers/zod"
import { buttonVariants } from "@workspace/ui/components/button"
import { FieldGroup } from "@workspace/ui/components/field"
import { useTranslations } from "next-intl"
import * as React from "react"
import { useForm } from "react-hook-form"

import { AuthPromptLink } from "../components/auth-prompt"
import { AuthStepHeader } from "../components/auth-step-header"
import { NewPasswordField } from "../password/new-password-field"
import { createResetSchema, type ResetValues } from "./reset-schema"
import { useResetPassword } from "./use-reset-password"
import { useResetToken } from "./use-reset-token"
import { Link } from "../i18n/navigation"

/** The page body for the emailed link: form, "link expired", or "done" */
export function ResetFlow() {
  const t = useTranslations("ResetPassword")
  const token = useResetToken()

  // A link without a token can only be asked for again
  if (token === null) return <InvalidLink />

  return (
    <div className="flex flex-col gap-8">
      <AuthStepHeader title={t("title")} description={t("description")} />
      {/* The form waits for the token, which only the browser can read */}
      {token && <ResetForm token={token} />}
    </div>
  )
}

function ResetForm({ token }: { token: string }) {
  const t = useTranslations("ResetPassword")
  const tAuth = useTranslations("Auth")
  const tFormErrors = useTranslations("Form.errors")
  const schema = React.useMemo(
    () =>
      createResetSchema({ password: tAuth("fields.password") }, tFormErrors),
    [tAuth, tFormErrors]
  )
  const form = useForm<ResetValues>({
    resolver: zodResolver(schema),
    defaultValues: { new_password: "" },
    mode: "onTouched",
  })
  const reset = useResetPassword(token, form)

  if (reset.done) return <Done />
  if (reset.invalidLink) return <InvalidLinkAlert />

  return (
    <form noValidate onSubmit={reset.submit}>
      <FieldGroup>
        <NewPasswordField form={form} name="new_password" autoFocus />
        <FormAlert>{reset.formError}</FormAlert>
        <SubmitButton pending={reset.isPending} pendingLabel={t("submitting")}>
          {t("submit")}
        </SubmitButton>
      </FieldGroup>
    </form>
  )
}

function InvalidLink() {
  const t = useTranslations("ResetPassword")
  return (
    <div className="flex flex-col gap-8">
      <AuthStepHeader title={t("title")} />
      <InvalidLinkAlert />
    </div>
  )
}

function InvalidLinkAlert() {
  const t = useTranslations("ResetPassword.errors")
  return (
    <FormAlert>
      {t("invalidLink")}{" "}
      <AuthPromptLink href="/forgot-password">
        {t("requestNewLink")}
      </AuthPromptLink>
    </FormAlert>
  )
}

function Done() {
  const t = useTranslations("ResetPassword")
  return (
    <div className="flex flex-col gap-6" role="status">
      <FormAlert tone="success">
        <strong className="font-medium">{t("doneTitle")}.</strong>{" "}
        {t("doneDescription")}
      </FormAlert>
      <Link href="/login" className={buttonVariants({ size: "lg" })}>
        {t("logIn")}
      </Link>
    </div>
  )
}
