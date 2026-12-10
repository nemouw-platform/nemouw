import { authMessages, mergeMessages } from "@workspace/auth/i18n/messages"
import { hasLocale } from "next-intl"
import { getRequestConfig } from "next-intl/server"
import { notFound } from "next/navigation"
import * as rootParams from "next/root-params"

import { routing } from "./routing"

export default getRequestConfig(async ({ locale }) => {
  // An explicit locale wins: Server Actions and Route Handlers cannot read
  // root params, so they pass it in (getTranslations({ locale })).
  if (!locale) {
    const param = await rootParams.locale()
    if (!hasLocale(routing.locales, param)) notFound()
    locale = param
  }

  // The shared texts (sign-in, form errors, bar controls), then this app's
  return {
    locale,
    messages: mergeMessages(
      await authMessages(locale),
      (await import(`../../messages/${locale}.json`)).default
    ),
  }
})
