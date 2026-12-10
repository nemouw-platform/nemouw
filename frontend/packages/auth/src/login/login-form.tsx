"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { FieldGroup } from "@workspace/ui/components/field"
import { FormAlert } from "@workspace/ui/components/form/form-alert"
import { SubmitButton } from "@workspace/ui/components/form/submit-button"
import { useTranslations } from "next-intl"
import * as React from "react"
import { useForm } from "react-hook-form"

import { AuthPromptLink } from "../components/auth-prompt"
import { FormEmailField } from "../components/email-field"
import { useAuthConfig } from "../config"
import { PasswordField } from "../password/password-field"
import { createLoginSchema, type LoginValues } from "./login-schema"
import { useLogin, type LoginNotice } from "./use-login"
import { useResumeSession } from "./use-resume-session"

export function LoginForm() {
  const t = useTranslations("Login")
  const tFields = useTranslations("Auth.fields")
  const tFormErrors = useTranslations("Form.errors")
  const schema = React.useMemo(
    () =>
      createLoginSchema(
        { email: tFields("email"), password: tFields("password") },
        tFormErrors
      ),
    [tFields, tFormErrors]
  )

  const form = useForm<LoginValues>({
    resolver: zodResolver(schema),
    defaultValues: { identifier: "", password: "" },
    mode: "onTouched",
  })
  const { submit, isPending, formError, notice } = useLogin(form)
  useResumeSession()
  const { errors } = form.formState

  return (
    <form noValidate onSubmit={submit}>
      <FieldGroup>
        <FormEmailField
          id="identifier"
          required
          // username: password managers fill the saved login here
          autoComplete="username"
          error={errors.identifier}
          {...form.register("identifier")}
        />
        <PasswordField
          id="password"
          required
          label={tFields("password")}
          placeholder={tFields("passwordPlaceholder")}
          autoComplete="current-password"
          labelAction={
            <AuthPromptLink href="/forgot-password">
              {t("forgotPassword")}
            </AuthPromptLink>
          }
          error={errors.password}
          {...form.register("password")}
        />

        <FormAlert>
          {notice ? (
            <LoginNoticeMessage
              notice={notice}
              email={form.getValues("identifier")}
            />
          ) : (
            formError
          )}
        </FormAlert>

        <SubmitButton pending={isPending} pendingLabel={t("submitting")}>
          {t("submit")}
        </SubmitButton>
      </FieldGroup>
    </form>
  )
}

/** The message for each login refusal, with the link that helps */
function LoginNoticeMessage({
  notice,
  email,
}: {
  notice: LoginNotice
  email: string
}) {
  const t = useTranslations("Login.errors")
  const { verifyEmailPath } = useAuthConfig()

  switch (notice) {
    case "invalidCredentials":
      return (
        <>
          {t("invalidCredentials")}{" "}
          <AuthPromptLink href="/forgot-password">
            {t("resetPassword")}
          </AuthPromptLink>
        </>
      )
    case "notVerified":
      return (
        <>
          {t("notVerified")}
          {verifyEmailPath && (
            <>
              {" "}
              <AuthPromptLink
                href={{ pathname: verifyEmailPath, query: { email } }}
              >
                {t("verifyEmail")}
              </AuthPromptLink>
            </>
          )}
        </>
      )
    case "suspended":
      return t("suspended")
    case "notAllowed":
      return t("notAllowed")
  }
}
