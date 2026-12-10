import type { Locale } from "@workspace/i18n"
import type authMessages from "@workspace/auth/messages/en.json"
import type dashboardMessages from "@workspace/dashboard/messages/en.json"

import type messages from "../messages/en.json"

// Types useTranslations / getTranslations keys and useLocale against en.json,
// merged with the shared texts of @workspace/auth
declare module "next-intl" {
  interface AppConfig {
    Locale: Locale
    Messages: typeof authMessages & typeof dashboardMessages & typeof messages
  }
}

declare module "react" {
  interface InputHTMLAttributes<T> {
    /** Safari: rules its password generator follows, e.g. "minlength: 8;" */
    passwordrules?: string
  }
}
