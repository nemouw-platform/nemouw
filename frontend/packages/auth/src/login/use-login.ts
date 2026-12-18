"use client"

import { useTranslations } from "next-intl"
import * as React from "react"
import type { UseFormReturn } from "react-hook-form"

import { isAllowedRole, useAuthConfig } from "../config"
import { fieldErrorMessage } from "../forms/api-errors"
import { useFormRequest } from "../forms/use-form-request"
import { useRouter } from "../i18n/navigation"
import {
  classifyLoginError,
  RoleNotAllowedError,
  type LoginFailure,
} from "./login-errors"
import type { LoginValues } from "./login-schema"

/** Failures the form shows with their own message and link */
export type LoginNotice = Extract<
  LoginFailure["kind"],
  "invalidCredentials" | "suspended" | "notVerified" | "notAllowed"
>

/**
 * Logs in (the backend sets the session cookies), then works out where the
 * user belongs, all while the button shows its pending state. A role this
 * app does not take is signed out again at once.
 */
export function useLogin(form: UseFormReturn<LoginValues>) {
  const router = useRouter()
  const config = useAuthConfig()
  const tForm = useTranslations("Form.errors")
  const [notice, setNotice] = React.useState<LoginNotice | null>(null)

  const login = useFormRequest(
    async (signal, values: LoginValues) => {
      const session = await config.api.login(values, { signal })
      if (!isAllowedRole(config, session.role)) {
        await config.api.logout().catch(() => undefined)
        throw new RoleNotAllowedError()
      }
      return config.loginDestination(session.role, signal)
    },
    {
      // replace: the back button must not return to the login form
      onSuccess: (destination) => router.replace(destination),
      onError: (error) => {
        const failure = classifyLoginError(error)
        switch (failure.kind) {
          case "fields":
            failure.fields.forEach(({ name, code }) =>
              form.setError(name, { message: fieldErrorMessage(code, tForm) })
            )
            return true
          case "general":
            return false
          default:
            setNotice(failure.kind)
            // Never echo a rejected password back into the field
            form.resetField("password")
            return true
        }
      },
    }
  )

  return {
    submit: form.handleSubmit((values) => {
      setNotice(null)
      login.run(values)
    }),
    isPending: login.isPending,
    formError: login.formError,
    notice,
  }
}
